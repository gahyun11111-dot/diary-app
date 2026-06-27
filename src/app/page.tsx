import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-indigo-100 p-4">
      <div className="text-center max-w-2xl mx-auto space-y-6">
        <h1 className="text-5xl font-extrabold text-indigo-700 tracking-tight">
          AI 학생 일기장
        </h1>
        <p className="text-xl text-gray-600 leading-relaxed">
          오늘 하루 무슨 일이 있었나요? 
          <br /> 
          솔직한 내 마음을 적으면 똑똑한 AI 친구가 따뜻한 답장을 보내줄 거예요.
        </p>
        
        <div className="pt-8">
          <Link
            href="/login"
            className="inline-block bg-indigo-600 text-white font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:bg-indigo-700 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            일기 쓰러 가기
          </Link>
        </div>
      </div>

      <div className="absolute bottom-8 text-sm text-gray-400">
        교사 및 학생 전용 플랫폼
      </div>
    </div>
  );
}
