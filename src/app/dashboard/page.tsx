"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, orderBy, getDocs, doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

// 일기 데이터 타입 정의
interface Diary {
  id: string;
  content: string;
  authorEmail: string;
  createdAt: string;
  aiResponse: string | null;
}

export default function DashboardPage() {
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 사용자 인증 및 권한 확인
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // 사용자가 선생님(teacher) 권한을 가지고 있는지 확인
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists() && userDoc.data().role === "teacher") {
            // 권한이 확인되면 일기 데이터 불러오기
            fetchDiaries();
          } else {
            alert("접근 권한이 없습니다. 선생님 계정으로 로그인해주세요.");
            router.push("/login");
          }
        } catch (error) {
          console.error("권한 확인 중 오류 발생:", error);
          router.push("/login");
        }
      } else {
        router.push("/login");
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Firestore에서 일기 데이터를 가져오는 함수
  const fetchDiaries = async () => {
    try {
      const q = query(collection(db, "diaries"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      
      const diaryData: Diary[] = [];
      querySnapshot.forEach((doc) => {
        diaryData.push({ id: doc.id, ...doc.data() } as Diary);
      });
      
      setDiaries(diaryData);
    } catch (error) {
      console.error("일기를 불러오는 중 오류 발생:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 날짜 포맷 함수
  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">교사 대시보드 👩‍🏫</h1>
            <p className="text-gray-500 mt-2">학생들이 작성한 일기와 AI의 답장을 한눈에 확인하세요.</p>
          </div>
          <button 
            onClick={() => auth.signOut()}
            className="bg-white px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all shadow-sm"
          >
            로그아웃
          </button>
        </header>

        {diaries.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg">아직 작성된 학생의 일기가 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {diaries.map((diary) => (
              <div 
                key={diary.id} 
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                    {diary.authorEmail.split("@")[0]} 학생
                  </span>
                  <span className="text-xs text-gray-400">
                    {formatDate(diary.createdAt)}
                  </span>
                </div>
                
                <div className="mb-6 flex-grow">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">학생의 일기</h3>
                  <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {diary.content}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-indigo-700 mb-2 flex items-center gap-1">
                    <span>✨</span> AI 선생님의 답장
                  </h3>
                  {diary.aiResponse ? (
                    <p className="text-indigo-900 text-sm leading-relaxed whitespace-pre-wrap bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                      {diary.aiResponse}
                    </p>
                  ) : (
                    <p className="text-gray-400 text-sm italic bg-gray-50 p-3 rounded-lg border border-gray-100">
                      AI가 답장을 작성하는 중이거나 통신 오류가 발생했습니다.
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
