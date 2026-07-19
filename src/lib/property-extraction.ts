import { z } from 'zod'
import type {
  ExtractedPropertyData,
  PropertyExtractionResult,
  PropertyExtractionError,
} from '@/src/types/property-extraction'

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

const ExtractedFieldSchema = z.object({
  value: z.unknown().nullable(),
  source: z.enum(['email', 'missing']),
  confidence: z.number().min(0).max(1),
  rawText: z.string().nullable(),
})

const ExtractedPropertyDataSchema = z.object({
  propertyType: ExtractedFieldSchema,
  propertyName: ExtractedFieldSchema,
  location: ExtractedFieldSchema,
  prefecture: ExtractedFieldSchema,
  municipality: ExtractedFieldSchema,
  nearestStation: ExtractedFieldSchema,
  stationWalkingMinutes: ExtractedFieldSchema,
  listPrice: ExtractedFieldSchema,
  landArea: ExtractedFieldSchema,
  buildingArea: ExtractedFieldSchema,
  yearBuilt: ExtractedFieldSchema,
  structure: ExtractedFieldSchema,
  floors: ExtractedFieldSchema,
  units: ExtractedFieldSchema,
  roomLayout: ExtractedFieldSchema,
  currentRent: ExtractedFieldSchema,
  assumedFullRent: ExtractedFieldSchema,
  annualRent: ExtractedFieldSchema,
  occupancyRate: ExtractedFieldSchema,
  vacancyRate: ExtractedFieldSchema,
  managementFee: ExtractedFieldSchema,
  repairFee: ExtractedFieldSchema,
  propertyTax: ExtractedFieldSchema,
  otherExpenses: ExtractedFieldSchema,
  zoneType: ExtractedFieldSchema,
  buildingCoverageRatio: ExtractedFieldSchema,
  floorAreaRatio: ExtractedFieldSchema,
  roadFacade: ExtractedFieldSchema,
  parking: ExtractedFieldSchema,
  repairHistory: ExtractedFieldSchema,
  renovationHistory: ExtractedFieldSchema,
})

const extractionPrompt = `You are an expert real estate analyst. Extract property information from the provided email text.

IMPORTANT RULES:
1. DO NOT invent or guess information that is not in the email
2. For missing information, set value to null
3. DO NOT calculate prices or valuations
4. For numeric values, use actual numbers (not strings)
5. For currency, use Japanese Yen amounts
6. For areas, convert to square meters if possible
7. For dates/years, extract the actual year

For each field, provide:
- value: the extracted value or null if not found
- source: "email" if found in email, "missing" if not
- confidence: 0-1 indicating confidence in extraction
- rawText: the original text from email or null

Return a JSON object with all fields.`

export async function extractPropertyInfoFromEmail(
  emailBody: string
): Promise<ExtractedPropertyData | PropertyExtractionError> {
  try {
    const apiKey = process.env.OPENAI_API_KEY

    if (!apiKey) {
      return {
        code: 'MISSING_API_KEY',
        message: 'OpenAI API key not configured',
      }
    }

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: extractionPrompt,
          },
          {
            role: 'user',
            content: `Please extract all property information from this email:\n\n${emailBody}`,
          },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      return {
        code: 'OPENAI_API_ERROR',
        message: 'Failed to call OpenAI API',
        description: error.error?.message || `HTTP ${response.status}`,
      }
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      return {
        code: 'INVALID_RESPONSE',
        message: 'Invalid response from OpenAI API',
      }
    }

    const parsed = JSON.parse(content)
    const validated = ExtractedPropertyDataSchema.parse(parsed)

    return validated as ExtractedPropertyData
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        code: 'VALIDATION_ERROR',
        message: 'Failed to validate extracted data',
        description: error.errors[0]?.message,
      }
    }

    if (error instanceof SyntaxError) {
      return {
        code: 'PARSE_ERROR',
        message: 'Failed to parse AI response as JSON',
      }
    }

    return {
      code: 'EXTRACTION_ERROR',
      message: 'An error occurred during property information extraction',
      description: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

export function createMissingPropertyData(): ExtractedPropertyData {
  const missingField = {
    value: null,
    source: 'missing' as const,
    confidence: 0,
    rawText: null,
  }

  return {
    propertyType: missingField,
    propertyName: missingField,
    location: missingField,
    prefecture: missingField,
    municipality: missingField,
    nearestStation: missingField,
    stationWalkingMinutes: missingField,
    listPrice: missingField,
    landArea: missingField,
    buildingArea: missingField,
    yearBuilt: missingField,
    structure: missingField,
    floors: missingField,
    units: missingField,
    roomLayout: missingField,
    currentRent: missingField,
    assumedFullRent: missingField,
    annualRent: missingField,
    occupancyRate: missingField,
    vacancyRate: missingField,
    managementFee: missingField,
    repairFee: missingField,
    propertyTax: missingField,
    otherExpenses: missingField,
    zoneType: missingField,
    buildingCoverageRatio: missingField,
    floorAreaRatio: missingField,
    roadFacade: missingField,
    parking: missingField,
    repairHistory: missingField,
    renovationHistory: missingField,
  }
}
