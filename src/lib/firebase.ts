// Firebase 설정 및 초기화 파일
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// 환경변수에서 Firebase 설정값을 가져옵니다. 
// 보안을 위해 키 값은 코드에 직접 작성하지 않고 .env.local 파일에 작성합니다.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Next.js 환경에서는 앱이 여러 번 초기화되는 것을 방지하기 위해 
// 이미 초기화된 앱이 있는지 확인합니다.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// 로그인 인증 기능과 데이터베이스(Firestore) 기능 내보내기
export const auth = getAuth(app);
export const db = getFirestore(app);
