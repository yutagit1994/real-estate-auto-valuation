export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Real Estate Auto Valuation</h1>
        <p className="text-xl text-gray-600 mb-8">自動不動産査定システム</p>
        <p className="text-gray-500">
          Gmailから不動産物件紹介メールを取得し、AIで物件情報を抽出・査定するシステムです。
        </p>
      </div>
    </main>
  )
}
