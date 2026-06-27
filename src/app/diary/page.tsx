"use client";

import { useState, useEffect } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, updateDoc, collection, addDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function DiaryPage() {
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const router = useRouter();

  // 로그인 상태 확인
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        // 로그인되어 있지 않으면 로그인 페이지로 이동
        router.push("/login");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleSave = async () => {
    if (!content.trim()) {
      alert("일기 내용을 입력해주세요!");
      return;
    }
    
    setIsSaving(true);
    setSaveMessage("일기를 저장하고 AI의 답장을 기다리고 있습니다...");

    try {
      // 1. 일기를 데이터베이스(Firestore)에 임시 저장 (AI 응답 전)
      const docRef = await addDoc(collection(db, "diaries"), {
        content: content,
        authorId: user.uid,
        authorEmail: user.email,
        createdAt: new Date().toISOString(),
        aiResponse: null
      });

      try {
        // 2. 백엔드 API를 호출하여 AI 답장 생성
        const aiRes = await fetch("/api/diary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: content })
        });

        if (aiRes.ok) {
          const data = await aiRes.json();
          // 3. AI 답장을 Firestore에 업데이트
          await updateDoc(doc(db, "diaries", docRef.id), {
            aiResponse: data.aiResponse
          });
          setSaveMessage("일기가 저장되었고 AI 답장이 도착했습니다! 선생님 대시보드에서 확인해주세요.");
        } else {
          setSaveMessage("일기는 저장되었지만 AI 답장을 불러오는데 실패했습니다.");
        }
      } catch (aiError) {
        setSaveMessage("일기는 저장되었지만 AI 통신 중 오류가 발생했습니다.");
      }

      setContent(""); // 입력창 비우기

      setTimeout(() => setSaveMessage(""), 5000);
    } catch (error) {
      console.error("저장 중 오류 발생:", error);
      alert("일기를 저장하는 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">로딩 중...</div>;
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] p-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">내 마음 일기장 📖</h1>
          <button 
            onClick={() => auth.signOut()}
            className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            로그아웃
          </button>
        </header>

        <main className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <p className="text-gray-500 mb-6 text-lg">
            오늘 하루는 어땠나요? 편하게 마음속 이야기를 적어보세요.
          </p>
          
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-64 p-6 bg-gray-50 border-none rounded-xl resize-none focus:ring-2 focus:ring-indigo-200 outline-none text-gray-700 text-lg leading-relaxed mb-6"
            placeholder="오늘 친구와 재미있게 놀았다. 그런데 조금 속상한 일도 있었다..."
          />

          <div className="flex items-center justify-between">
            <p className="text-indigo-600 font-medium">
              {saveMessage}
            </p>
            <button
              onClick={handleSave}
              disabled={isSaving || !content.trim()}
              className={`px-8 py-3 rounded-full font-bold text-white transition-all ${
                isSaving || !content.trim() 
                ? "bg-gray-300 cursor-not-allowed" 
                : "bg-indigo-500 hover:bg-indigo-600 hover:-translate-y-1 shadow-md hover:shadow-lg"
              }`}
            >
              {isSaving ? "저장 중..." : "일기 저장하기"}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
