import { z } from 'zod'
import type {
  ReplyGenerationInput,
  ReplyGenerationResult,
  ReplyGenerationError,
} from '@/src/types/reply-generation'
import { isReplyGenerationError } from '@/src/types/reply-generation'

export { isReplyGenerationError }

const ReplyGenerationSchema = z.object({
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(10000),
})

type ReplyGenerationOutput = z.infer<typeof ReplyGenerationSchema>

function formatJPY(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return '未定'
  }
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0,
  }).format(value)
}

function buildSystemPrompt(): string {
  return `You are a professional real estate valuation report generator. Your task is to create a professional and polite email reply for a real estate inquiry.

CRITICAL CONSTRAINTS:
1. You MUST NOT modify any numbers, prices, or valuations provided to you
2. You MUST NOT round, adjust, or recalculate any monetary values
3. You MUST NOT change or reinterpret the investment decision provided
4. You MUST NOT guess or assume values for missing information
5. You MUST use the exact values provided in the input
6. You MUST NOT add qualifications or disclaimers to numeric values
7. If information is missing (null), acknowledge it was not available for analysis

Your role is ONLY to:
- Structure the provided data into a professional email format
- Write professional, courteous explanatory text
- Explain the valuation methodology clearly
- Present the calculated results exactly as provided
- Suggest next steps appropriately based on the investment decision

Generate a professional Japanese reply email with:
1. A subject line (件名)
2. A professional email body (本文)

The email should be formal but friendly, and suitable for a business property inquiry response.`
}

function buildUserPrompt(input: ReplyGenerationInput): string {
  const {
    propertyData,
    valuationData,
    emailData,
  } = input

  // Format missing data notification
  const missingFields: string[] = []

  if (!propertyData.address) missingFields.push('住所')
  if (!propertyData.listPrice) missingFields.push('売出価格')
  if (!propertyData.buildingArea) missingFields.push('建物面積')
  if (!propertyData.landArea) missingFields.push('土地面積')
  if (!propertyData.annualRent && propertyData.propertyType === '投資用')
    missingFields.push('年間賃料')

  const missingDataText =
    missingFields.length > 0
      ? `\n\n以下の情報が利用できません: ${missingFields.join('、')}`
      : ''

  return `Please generate a professional real estate valuation reply email with the following information:

PROPERTY INFORMATION:
- Address: ${propertyData.address || 'Not provided'}
- Property Type: ${propertyData.propertyType || 'Not specified'}
- List Price: ${formatJPY(propertyData.listPrice)}
- Building Area: ${propertyData.buildingArea ? propertyData.buildingArea + '㎡' : 'Not provided'}
- Land Area: ${propertyData.landArea ? propertyData.landArea + '㎡' : 'Not provided'}
- Year Built: ${propertyData.yearBuilt || 'Not provided'}
- Structure: ${propertyData.structure || 'Not specified'}
- Units: ${propertyData.units ? propertyData.units + ' units' : 'N/A'}
- Annual Rent: ${formatJPY(propertyData.annualRent)}
- Occupancy Rate: ${propertyData.occupancyRate ? (propertyData.occupancyRate * 100).toFixed(1) + '%' : 'Not provided'}

VALUATION RESULTS (These are final calculated values - DO NOT MODIFY):
- Income Approach Valuation: ${formatJPY(valuationData.incomeApproachValue)}
  * NOI: ${formatJPY(valuationData.incomeApproachNOI)}
- Comparable Approach Valuation: ${formatJPY(valuationData.comparableApproachValue)}
  * Number of Comparables: ${valuationData.comparableCount}
- Cost Approach Valuation: ${formatJPY(valuationData.costApproachValue)}
  * Land Value: ${formatJPY(valuationData.landValue)}

AGGREGATED VALUATION (Final Result - DO NOT MODIFY):
- Total Aggregated Value: ${formatJPY(valuationData.aggregatedValue)}

RECOMMENDED PRICES (Final Calculated Values - DO NOT MODIFY):
- Recommended Offer Price: ${formatJPY(valuationData.recommendedOfferPrice)}
- Maximum Offer Price: ${formatJPY(valuationData.maximumOfferPrice)}

INVESTMENT DECISION (DO NOT MODIFY): ${valuationData.investmentDecision}

VALUATION ASSUMPTIONS:
${Object.entries(valuationData.assumptions)
  .map(([key, val]) => `- ${key}: ${val}`)
  .join('\n')}

DATA SOURCES:
${valuationData.dataSources.map((source) => `- ${source}`).join('\n')}

SENDER INFO:
- Original Email From: ${emailData.senderEmail || 'Unknown'}

${missingDataText}

Generate a professional Japanese business email reply that:
1. Thanks them for the inquiry
2. Provides a clear property overview
3. Explains each valuation method clearly
4. States the final aggregated valuation value
5. Recommends the calculated offer prices
6. Provides the investment decision and reasoning
7. Mentions any missing data that affected the analysis
8. Suggests appropriate next steps based on the decision

Format the output as JSON with this exact structure (validate carefully):
{
  "subject": "Your email subject line in Japanese",
  "body": "Your complete email body in Japanese with proper formatting"
}`
}

export async function generateReplyEmail(
  input: ReplyGenerationInput
): Promise<ReplyGenerationResult | ReplyGenerationError> {
  try {
    const { default: OpenAI } = await import('openai')

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    const response = await (client as any).chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 2000,
      system: buildSystemPrompt(),
      messages: [
        {
          role: 'user',
          content: buildUserPrompt(input),
        },
      ],
    } as any)

    // Extract text content
    const choice = response.choices?.[0]
    if (!choice || choice.message?.role !== 'assistant') {
      return {
        code: 'INVALID_RESPONSE',
        message: 'OpenAI returned unexpected response format',
      }
    }

    const textContent = choice.message?.content
    if (typeof textContent !== 'string') {
      return {
        code: 'INVALID_RESPONSE',
        message: 'OpenAI returned non-text response',
      }
    }

    // Parse JSON response
    let parsed: ReplyGenerationOutput
    try {
      parsed = ReplyGenerationSchema.parse(JSON.parse(textContent))
    } catch (parseError) {
      return {
        code: 'INVALID_JSON',
        message: 'Failed to parse AI response as valid JSON',
        details: parseError instanceof Error ? parseError.message : 'Unknown error',
      }
    }

    return {
      subject: parsed.subject,
      body: parsed.body,
      properties: input.emailData,
    }
  } catch (error) {
    if (error instanceof Error) {
      // Check for OpenAI API errors
      if ('status' in error) {
        return {
          code: 'OPENAI_API_ERROR',
          message: 'OpenAI API error',
          details: error.message,
        }
      }
      return {
        code: 'GENERATION_ERROR',
        message: 'Failed to generate reply email',
        details: error.message,
      }
    }

    return {
      code: 'UNKNOWN_ERROR',
      message: 'Unknown error during reply generation',
    }
  }
}
