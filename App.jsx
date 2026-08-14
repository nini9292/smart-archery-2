import { useState, useEffect, useRef, useCallback } from "react";
import {
  Camera,
  X,
  LogOut,
  ChevronLeft,
  ChevronDown,
  Trash2,
  Target,
  History as HistoryIcon,
  RotateCcw,
  Check,
  Lock,
  Calendar,
  Trophy,
} from "lucide-react";

const TEACHER_PASSWORD = "2580";

// ============================================================
// 🔌 Claude 아티팩트 밖(GitHub Pages 등)에서 실행될 때를 위한 대체 저장소
// window.storage가 없을 때만 localStorage 기반으로 자동 흉내냅니다.
// 주의: 이 경우 데이터가 "기기(브라우저)별로 따로" 저장되어,
// 다른 학생 기기·교사 기기와 서로 공유되지 않습니다.
// 모두가 같은 기록을 보게 하려면 Supabase 같은 실제 DB 연동이 필요해요.
// ============================================================
if (typeof window !== "undefined" && !window.storage) {
  const LS_KEY = "smart-archery-storage";
  const readAll = () => {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || "{}");
    } catch {
      return {};
    }
  };
  const writeAll = (data) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch {}
  };
  window.storage = {
    async get(key, shared) {
      const data = readAll();
      if (!(key in data)) throw new Error("key not found: " + key);
      return { key, value: data[key], shared: !!shared };
    },
    async set(key, value, shared) {
      const data = readAll();
      data[key] = value;
      writeAll(data);
      return { key, value, shared: !!shared };
    },
    async delete(key, shared) {
      const data = readAll();
      const existed = key in data;
      delete data[key];
      writeAll(data);
      return { key, deleted: existed, shared: !!shared };
    },
    async list(prefix, shared) {
      const data = readAll();
      const p = prefix || "";
      const keys = Object.keys(data).filter((k) => k.startsWith(p));
      return { keys, prefix: p, shared: !!shared };
    },
  };
}

// ============================================================
// 📋 학생 명단 데이터 (1학년 1~10반, 엑셀 명렬표 기준)
// grade(학년), classNum(반), number(번호), name(이름)
// ============================================================
const STUDENTS = [
  { grade: 1, classNum: 1, number: 1, name: "강건우" },
  { grade: 1, classNum: 1, number: 2, name: "강채원" },
  { grade: 1, classNum: 1, number: 3, name: "김민채" },
  { grade: 1, classNum: 1, number: 4, name: "김유찬" },
  { grade: 1, classNum: 1, number: 5, name: "김은세" },
  { grade: 1, classNum: 1, number: 6, name: "맹수혁" },
  { grade: 1, classNum: 1, number: 7, name: "문수빈" },
  { grade: 1, classNum: 1, number: 8, name: "문지민" },
  { grade: 1, classNum: 1, number: 9, name: "문지영" },
  { grade: 1, classNum: 1, number: 10, name: "박세준" },
  { grade: 1, classNum: 1, number: 11, name: "박세희" },
  { grade: 1, classNum: 1, number: 12, name: "박희연" },
  { grade: 1, classNum: 1, number: 13, name: "백윤지" },
  { grade: 1, classNum: 1, number: 14, name: "서예준" },
  { grade: 1, classNum: 1, number: 15, name: "서우빈" },
  { grade: 1, classNum: 1, number: 16, name: "서은별" },
  { grade: 1, classNum: 1, number: 17, name: "성윤서" },
  { grade: 1, classNum: 1, number: 18, name: "유희찬" },
  { grade: 1, classNum: 1, number: 19, name: "이나로" },
  { grade: 1, classNum: 1, number: 20, name: "이태윤" },
  { grade: 1, classNum: 1, number: 21, name: "이하람" },
  { grade: 1, classNum: 1, number: 22, name: "전하연" },
  { grade: 1, classNum: 1, number: 23, name: "전효린" },
  { grade: 1, classNum: 1, number: 24, name: "정찬혁" },
  { grade: 1, classNum: 1, number: 25, name: "조윤찬" },
  { grade: 1, classNum: 1, number: 26, name: "최제인" },
  { grade: 1, classNum: 1, number: 27, name: "홍지후" },
  { grade: 1, classNum: 1, number: 28, name: "박서연" },
  { grade: 1, classNum: 2, number: 1, name: "강도혁" },
  { grade: 1, classNum: 2, number: 2, name: "강서윤" },
  { grade: 1, classNum: 2, number: 3, name: "김민정" },
  { grade: 1, classNum: 2, number: 4, name: "김서연" },
  { grade: 1, classNum: 2, number: 5, name: "김서현" },
  { grade: 1, classNum: 2, number: 6, name: "김시완" },
  { grade: 1, classNum: 2, number: 7, name: "김재현" },
  { grade: 1, classNum: 2, number: 8, name: "노하람" },
  { grade: 1, classNum: 2, number: 9, name: "모채원" },
  { grade: 1, classNum: 2, number: 10, name: "문지후" },
  { grade: 1, classNum: 2, number: 11, name: "문채윤" },
  { grade: 1, classNum: 2, number: 12, name: "박찬영" },
  { grade: 1, classNum: 2, number: 13, name: "서민승" },
  { grade: 1, classNum: 2, number: 14, name: "손예나" },
  { grade: 1, classNum: 2, number: 15, name: "이가온" },
  { grade: 1, classNum: 2, number: 16, name: "이건우" },
  { grade: 1, classNum: 2, number: 17, name: "이루아" },
  { grade: 1, classNum: 2, number: 18, name: "이태빈" },
  { grade: 1, classNum: 2, number: 19, name: "이하랑" },
  { grade: 1, classNum: 2, number: 20, name: "전유하" },
  { grade: 1, classNum: 2, number: 21, name: "정수현" },
  { grade: 1, classNum: 2, number: 22, name: "정재율" },
  { grade: 1, classNum: 2, number: 23, name: "진승현" },
  { grade: 1, classNum: 2, number: 24, name: "최예진" },
  { grade: 1, classNum: 2, number: 25, name: "하나연" },
  { grade: 1, classNum: 2, number: 26, name: "홍의성" },
  { grade: 1, classNum: 2, number: 27, name: "황우진" },
  { grade: 1, classNum: 2, number: 28, name: "장서영" },
  { grade: 1, classNum: 3, number: 1, name: "강동윤" },
  { grade: 1, classNum: 3, number: 2, name: "강소율" },
  { grade: 1, classNum: 3, number: 3, name: "김민아" },
  { grade: 1, classNum: 3, number: 4, name: "김서연" },
  { grade: 1, classNum: 3, number: 5, name: "김성현" },
  { grade: 1, classNum: 3, number: 6, name: "김재현" },
  { grade: 1, classNum: 3, number: 7, name: "김태건" },
  { grade: 1, classNum: 3, number: 8, name: "남우영" },
  { grade: 1, classNum: 3, number: 9, name: "류승연" },
  { grade: 1, classNum: 3, number: 10, name: "박나연" },
  { grade: 1, classNum: 3, number: 11, name: "방시은" },
  { grade: 1, classNum: 3, number: 12, name: "백시우" },
  { grade: 1, classNum: 3, number: 13, name: "서지후" },
  { grade: 1, classNum: 3, number: 14, name: "손예인" },
  { grade: 1, classNum: 3, number: 15, name: "유재윤" },
  { grade: 1, classNum: 3, number: 16, name: "윤진서" },
  { grade: 1, classNum: 3, number: 17, name: "이건율" },
  { grade: 1, classNum: 3, number: 18, name: "이사랑" },
  { grade: 1, classNum: 3, number: 19, name: "이진우" },
  { grade: 1, classNum: 3, number: 20, name: "이현승" },
  { grade: 1, classNum: 3, number: 21, name: "장수련" },
  { grade: 1, classNum: 3, number: 22, name: "정연우" },
  { grade: 1, classNum: 3, number: 23, name: "정인지" },
  { grade: 1, classNum: 3, number: 24, name: "최설희" },
  { grade: 1, classNum: 3, number: 25, name: "최준영" },
  { grade: 1, classNum: 3, number: 26, name: "한수인" },
  { grade: 1, classNum: 3, number: 27, name: "함승윤" },
  { grade: 1, classNum: 3, number: 28, name: "윤서아" },
  { grade: 1, classNum: 4, number: 1, name: "강신유" },
  { grade: 1, classNum: 4, number: 2, name: "강예서" },
  { grade: 1, classNum: 4, number: 3, name: "김류희" },
  { grade: 1, classNum: 4, number: 4, name: "김서현" },
  { grade: 1, classNum: 4, number: 5, name: "김주원" },
  { grade: 1, classNum: 4, number: 6, name: "나은준" },
  { grade: 1, classNum: 4, number: 7, name: "노은별" },
  { grade: 1, classNum: 4, number: 8, name: "박서빈" },
  { grade: 1, classNum: 4, number: 9, name: "배서준" },
  { grade: 1, classNum: 4, number: 10, name: "서유천" },
  { grade: 1, classNum: 4, number: 11, name: "서희천" },
  { grade: 1, classNum: 4, number: 12, name: "송지아" },
  { grade: 1, classNum: 4, number: 13, name: "유승민" },
  { grade: 1, classNum: 4, number: 14, name: "유지원" },
  { grade: 1, classNum: 4, number: 15, name: "윤예성" },
  { grade: 1, classNum: 4, number: 16, name: "이경환" },
  { grade: 1, classNum: 4, number: 17, name: "이다슬" },
  { grade: 1, classNum: 4, number: 18, name: "이서아" },
  { grade: 1, classNum: 4, number: 19, name: "이준환" },
  { grade: 1, classNum: 4, number: 20, name: "이현우" },
  { grade: 1, classNum: 4, number: 21, name: "이혜린" },
  { grade: 1, classNum: 4, number: 22, name: "정예서" },
  { grade: 1, classNum: 4, number: 23, name: "정이수" },
  { grade: 1, classNum: 4, number: 24, name: "최다훈" },
  { grade: 1, classNum: 4, number: 25, name: "최인서" },
  { grade: 1, classNum: 4, number: 26, name: "한지원" },
  { grade: 1, classNum: 4, number: 27, name: "한태양" },
  { grade: 1, classNum: 4, number: 28, name: "이해슬" },
  { grade: 1, classNum: 5, number: 1, name: "강연호" },
  { grade: 1, classNum: 5, number: 2, name: "강유라" },
  { grade: 1, classNum: 5, number: 3, name: "김단아" },
  { grade: 1, classNum: 5, number: 4, name: "김서현" },
  { grade: 1, classNum: 5, number: 5, name: "김선우" },
  { grade: 1, classNum: 5, number: 6, name: "김주원" },
  { grade: 1, classNum: 5, number: 7, name: "김현수" },
  { grade: 1, classNum: 5, number: 8, name: "남윤경" },
  { grade: 1, classNum: 5, number: 9, name: "박서연" },
  { grade: 1, classNum: 5, number: 10, name: "박시영" },
  { grade: 1, classNum: 5, number: 11, name: "박혜주" },
  { grade: 1, classNum: 5, number: 12, name: "백도훈" },
  { grade: 1, classNum: 5, number: 13, name: "송근우" },
  { grade: 1, classNum: 5, number: 14, name: "신수민" },
  { grade: 1, classNum: 5, number: 15, name: "유서우" },
  { grade: 1, classNum: 5, number: 16, name: "유이정" },
  { grade: 1, classNum: 5, number: 17, name: "이도희" },
  { grade: 1, classNum: 5, number: 18, name: "이세원" },
  { grade: 1, classNum: 5, number: 19, name: "이준" },
  { grade: 1, classNum: 5, number: 20, name: "이하은" },
  { grade: 1, classNum: 5, number: 21, name: "정유나" },
  { grade: 1, classNum: 5, number: 22, name: "정유철" },
  { grade: 1, classNum: 5, number: 23, name: "최가연" },
  { grade: 1, classNum: 5, number: 24, name: "최서준" },
  { grade: 1, classNum: 5, number: 25, name: "최서진" },
  { grade: 1, classNum: 5, number: 26, name: "한지혁" },
  { grade: 1, classNum: 5, number: 27, name: "현주은" },
  { grade: 1, classNum: 5, number: 28, name: "김동찬" },
  { grade: 1, classNum: 6, number: 1, name: "강준우" },
  { grade: 1, classNum: 6, number: 2, name: "김나윤" },
  { grade: 1, classNum: 6, number: 3, name: "김민지" },
  { grade: 1, classNum: 6, number: 4, name: "김민후" },
  { grade: 1, classNum: 6, number: 5, name: "김성진" },
  { grade: 1, classNum: 6, number: 6, name: "김주하" },
  { grade: 1, classNum: 6, number: 7, name: "김하진" },
  { grade: 1, classNum: 6, number: 8, name: "김희은" },
  { grade: 1, classNum: 6, number: 9, name: "박서현" },
  { grade: 1, classNum: 6, number: 10, name: "박시우" },
  { grade: 1, classNum: 6, number: 11, name: "박지율" },
  { grade: 1, classNum: 6, number: 12, name: "박한진" },
  { grade: 1, classNum: 6, number: 13, name: "송예담" },
  { grade: 1, classNum: 6, number: 14, name: "심다인" },
  { grade: 1, classNum: 6, number: 15, name: "오세영" },
  { grade: 1, classNum: 6, number: 16, name: "유수빈" },
  { grade: 1, classNum: 6, number: 17, name: "이서율" },
  { grade: 1, classNum: 6, number: 18, name: "이소은" },
  { grade: 1, classNum: 6, number: 19, name: "이주한" },
  { grade: 1, classNum: 6, number: 20, name: "이채윤" },
  { grade: 1, classNum: 6, number: 21, name: "임성진" },
  { grade: 1, classNum: 6, number: 22, name: "정유나" },
  { grade: 1, classNum: 6, number: 23, name: "정유찬" },
  { grade: 1, classNum: 6, number: 24, name: "차예나" },
  { grade: 1, classNum: 6, number: 25, name: "최영준" },
  { grade: 1, classNum: 6, number: 26, name: "한유건" },
  { grade: 1, classNum: 6, number: 27, name: "홍예음" },
  { grade: 1, classNum: 6, number: 28, name: "김나경" },
  { grade: 1, classNum: 7, number: 1, name: "강태웅" },
  { grade: 1, classNum: 7, number: 2, name: "고민경" },
  { grade: 1, classNum: 7, number: 3, name: "김나언" },
  { grade: 1, classNum: 7, number: 4, name: "김민성" },
  { grade: 1, classNum: 7, number: 5, name: "김시현" },
  { grade: 1, classNum: 7, number: 6, name: "김찬" },
  { grade: 1, classNum: 7, number: 7, name: "김태희" },
  { grade: 1, classNum: 7, number: 8, name: "김하준" },
  { grade: 1, classNum: 7, number: 9, name: "박세아" },
  { grade: 1, classNum: 7, number: 10, name: "박시헌" },
  { grade: 1, classNum: 7, number: 11, name: "박지민" },
  { grade: 1, classNum: 7, number: 12, name: "송지현" },
  { grade: 1, classNum: 7, number: 13, name: "안채은" },
  { grade: 1, classNum: 7, number: 14, name: "오다준" },
  { grade: 1, classNum: 7, number: 15, name: "위새연" },
  { grade: 1, classNum: 7, number: 16, name: "유정현" },
  { grade: 1, classNum: 7, number: 17, name: "이수아" },
  { grade: 1, classNum: 7, number: 18, name: "이승우" },
  { grade: 1, classNum: 7, number: 19, name: "이은수" },
  { grade: 1, classNum: 7, number: 20, name: "이주빈" },
  { grade: 1, classNum: 7, number: 21, name: "임주환" },
  { grade: 1, classNum: 7, number: 22, name: "정유준" },
  { grade: 1, classNum: 7, number: 23, name: "정재은" },
  { grade: 1, classNum: 7, number: 24, name: "진고은" },
  { grade: 1, classNum: 7, number: 25, name: "최윤성" },
  { grade: 1, classNum: 7, number: 26, name: "하지환" },
  { grade: 1, classNum: 7, number: 27, name: "홍예나" },
  { grade: 1, classNum: 8, number: 1, name: "강하랑" },
  { grade: 1, classNum: 8, number: 2, name: "고수민" },
  { grade: 1, classNum: 8, number: 3, name: "김가온" },
  { grade: 1, classNum: 8, number: 4, name: "김도현" },
  { grade: 1, classNum: 8, number: 5, name: "김연아" },
  { grade: 1, classNum: 8, number: 6, name: "김지유" },
  { grade: 1, classNum: 8, number: 7, name: "김하준" },
  { grade: 1, classNum: 8, number: 8, name: "박민기" },
  { grade: 1, classNum: 8, number: 9, name: "박세은" },
  { grade: 1, classNum: 8, number: 10, name: "박수진" },
  { grade: 1, classNum: 8, number: 11, name: "박예호" },
  { grade: 1, classNum: 8, number: 12, name: "박지율" },
  { grade: 1, classNum: 8, number: 13, name: "신우현" },
  { grade: 1, classNum: 8, number: 14, name: "양효림" },
  { grade: 1, classNum: 8, number: 15, name: "엄하랑" },
  { grade: 1, classNum: 8, number: 16, name: "원혜음" },
  { grade: 1, classNum: 8, number: 17, name: "이승준" },
  { grade: 1, classNum: 8, number: 18, name: "이시은" },
  { grade: 1, classNum: 8, number: 19, name: "이윤수" },
  { grade: 1, classNum: 8, number: 20, name: "이은채" },
  { grade: 1, classNum: 8, number: 21, name: "장근영" },
  { grade: 1, classNum: 8, number: 22, name: "정우빈" },
  { grade: 1, classNum: 8, number: 23, name: "정지민" },
  { grade: 1, classNum: 8, number: 24, name: "조현아" },
  { grade: 1, classNum: 8, number: 25, name: "최은성" },
  { grade: 1, classNum: 8, number: 26, name: "최호진" },
  { grade: 1, classNum: 8, number: 27, name: "황예원" },
  { grade: 1, classNum: 9, number: 1, name: "고은찬" },
  { grade: 1, classNum: 9, number: 2, name: "공아린" },
  { grade: 1, classNum: 9, number: 3, name: "김가빈" },
  { grade: 1, classNum: 9, number: 4, name: "김도윤" },
  { grade: 1, classNum: 9, number: 5, name: "김예린" },
  { grade: 1, classNum: 9, number: 6, name: "김주영" },
  { grade: 1, classNum: 9, number: 7, name: "김태민" },
  { grade: 1, classNum: 9, number: 8, name: "김하율" },
  { grade: 1, classNum: 9, number: 9, name: "박세희" },
  { grade: 1, classNum: 9, number: 10, name: "박수빈" },
  { grade: 1, classNum: 9, number: 11, name: "박은성" },
  { grade: 1, classNum: 9, number: 12, name: "박지원" },
  { grade: 1, classNum: 9, number: 13, name: "신웅" },
  { grade: 1, classNum: 9, number: 14, name: "양원준" },
  { grade: 1, classNum: 9, number: 15, name: "엄채원" },
  { grade: 1, classNum: 9, number: 16, name: "오해슬" },
  { grade: 1, classNum: 9, number: 17, name: "이승훈" },
  { grade: 1, classNum: 9, number: 18, name: "이시은" },
  { grade: 1, classNum: 9, number: 19, name: "이우준" },
  { grade: 1, classNum: 9, number: 20, name: "이은도" },
  { grade: 1, classNum: 9, number: 21, name: "임경철" },
  { grade: 1, classNum: 9, number: 22, name: "장유민" },
  { grade: 1, classNum: 9, number: 23, name: "정시원" },
  { grade: 1, classNum: 9, number: 24, name: "조윤슬" },
  { grade: 1, classNum: 9, number: 25, name: "최은수" },
  { grade: 1, classNum: 9, number: 26, name: "최형욱" },
  { grade: 1, classNum: 9, number: 27, name: "황해인" },
  { grade: 1, classNum: 10, number: 1, name: "박서영" },
  { grade: 1, classNum: 10, number: 2, name: "구채원" },
  { grade: 1, classNum: 10, number: 3, name: "권순후" },
  { grade: 1, classNum: 10, number: 4, name: "김가령" },
  { grade: 1, classNum: 10, number: 5, name: "김은빈" },
  { grade: 1, classNum: 10, number: 6, name: "김은율" },
  { grade: 1, classNum: 10, number: 7, name: "김태우" },
  { grade: 1, classNum: 10, number: 8, name: "김하윤" },
  { grade: 1, classNum: 10, number: 9, name: "박소현" },
  { grade: 1, classNum: 10, number: 10, name: "박재윤" },
  { grade: 1, classNum: 10, number: 11, name: "박준호" },
  { grade: 1, classNum: 10, number: 12, name: "신유찬" },
  { grade: 1, classNum: 10, number: 13, name: "양서안" },
  { grade: 1, classNum: 10, number: 14, name: "연솔" },
  { grade: 1, classNum: 10, number: 15, name: "오은채" },
  { grade: 1, classNum: 10, number: 16, name: "이영현" },
  { grade: 1, classNum: 10, number: 17, name: "이예준" },
  { grade: 1, classNum: 10, number: 18, name: "이예진" },
  { grade: 1, classNum: 10, number: 19, name: "이용준" },
  { grade: 1, classNum: 10, number: 20, name: "전시후" },
  { grade: 1, classNum: 10, number: 21, name: "전윤재" },
  { grade: 1, classNum: 10, number: 22, name: "정하진" },
  { grade: 1, classNum: 10, number: 23, name: "정혜인" },
  { grade: 1, classNum: 10, number: 24, name: "조연지" },
  { grade: 1, classNum: 10, number: 25, name: "진준형" },
  { grade: 1, classNum: 10, number: 26, name: "최인섭" },
  { grade: 1, classNum: 10, number: 28, name: "이지훈" },
];

// ---------- 유틸 ----------
const ringColor = (score) => {
  if (score >= 9) return "var(--gold)";
  if (score >= 7) return "var(--red)";
  if (score >= 5) return "var(--blue)";
  if (score >= 3) return "var(--blk)";
  return "var(--wht)";
};
const ringText = (score) => (score >= 5 && score < 9 ? "#F3EFE4" : score >= 9 ? "#3A2A05" : score >= 3 ? "#F3EFE4" : "#20281f");

const RING_SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const RINGS = RING_SCORES.map((score) => ({ score, r: 100 - (score - 1) * 8.1 }));

function fmtTime(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getMonth() + 1}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function recordKey(p) {
  return `record:${p.grade}-${p.classNum}-${p.number}-${Date.now()}`;
}

function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const SESSIONS = Array.from({ length: 20 }, (_, i) => i + 1);

// ---------- 홈 화면 앱 아이콘 생성 (표적 모양) ----------
function generateAppIcon() {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#0B3D7A";
    ctx.fillRect(0, 0, 192, 192);
    const cx = 96;
    const cy = 96;
    const ringDefs = [
      { r: 86, color: "#F1ECDF" },
      { r: 74, color: "#2B2E33" },
      { r: 60, color: "#3E7FA6" },
      { r: 44, color: "#C1402F" },
      { r: 26, color: "#E3B23C" },
    ];
    ringDefs.forEach(({ r, color }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

// ---------- 표적 다이얼 (시그니처 컴포넌트) ----------
function TargetDial({ onPick, size = 240 }) {
  return (
    <svg viewBox="0 0 220 220" width={size} height={size} style={{ display: "block", margin: "0 auto" }}>
      <circle cx="110" cy="110" r="104" fill="none" stroke="var(--line)" strokeWidth="1" />
      {RINGS.map(({ score, r }) => (
        <g key={score} onClick={() => onPick(score)} style={{ cursor: "pointer" }}>
          <circle cx="110" cy="110" r={r} fill={ringColor(score)} stroke="rgba(0,0,0,0.18)" strokeWidth="0.5" />
        </g>
      ))}
      {[2, 4, 6, 8, 10].map((score) => {
        const r = RINGS.find((x) => x.score === score).r;
        return (
          <text
            key={score}
            x="110"
            y={110 - r + 13}
            textAnchor="middle"
            fontFamily="Oswald, sans-serif"
            fontSize="10"
            fontWeight="600"
            fill={ringText(score)}
            style={{ pointerEvents: "none" }}
          >
            {score}
          </text>
        );
      })}
    </svg>
  );
}

// ---------- 메인 앱 ----------
export default function App() {
  const [profile, setProfile] = useState(null);
  const [mode, setMode] = useState("boot"); // boot | login | student | teacherLogin | teacher
  const [tab, setTab] = useState("session"); // session | record | ranking | history
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [selectedSession, setSelectedSession] = useState(1);
  const [arrows, setArrows] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // 로그인(명단 선택) 상태
  const availableGrades = Array.from(new Set(STUDENTS.map((s) => s.grade))).sort((a, b) => a - b);
  const [selectedGrade, setSelectedGrade] = useState(availableGrades[0] ?? 1);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedNumber, setSelectedNumber] = useState("");

  const [myRecords, setMyRecords] = useState([]);
  const [loadingMy, setLoadingMy] = useState(false);

  const [allRecords, setAllRecords] = useState([]);
  const [loadingAll, setLoadingAll] = useState(false);
  const [filterGrade, setFilterGrade] = useState("all");
  const [filterClass, setFilterClass] = useState("all");
  const [expandedKey, setExpandedKey] = useState(null);
  const [teacherTab, setTeacherTab] = useState("students"); // students | ranking

  const [teacherPassInput, setTeacherPassInput] = useState("");
  const [teacherChecking, setTeacherChecking] = useState(false);

  const fileInputRef = useRef(null);

  // 홈 화면에 추가했을 때 앱처럼 보이도록 메타태그·매니페스트 주입
  useEffect(() => {
    try {
      document.title = "스마트 양궁 훈련";
      const setMeta = (name, content) => {
        let el = document.querySelector(`meta[name="${name}"]`);
        if (!el) {
          el = document.createElement("meta");
          el.setAttribute("name", name);
          document.head.appendChild(el);
        }
        el.setAttribute("content", content);
      };
      setMeta("viewport", "width=device-width, initial-scale=1.0, viewport-fit=cover");
      setMeta("theme-color", "#0B3D7A");
      setMeta("apple-mobile-web-app-capable", "yes");
      setMeta("apple-mobile-web-app-status-bar-style", "black-translucent");
      setMeta("apple-mobile-web-app-title", "스마트 양궁");
      setMeta("mobile-web-app-capable", "yes");

      const iconUrl = generateAppIcon();
      if (iconUrl) {
        let appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
        if (!appleIcon) {
          appleIcon = document.createElement("link");
          appleIcon.setAttribute("rel", "apple-touch-icon");
          document.head.appendChild(appleIcon);
        }
        appleIcon.setAttribute("href", iconUrl);

        let favicon = document.querySelector('link[rel="icon"]');
        if (!favicon) {
          favicon = document.createElement("link");
          favicon.setAttribute("rel", "icon");
          document.head.appendChild(favicon);
        }
        favicon.setAttribute("href", iconUrl);

        const manifest = {
          name: "스마트 양궁 훈련",
          short_name: "스마트양궁",
          start_url: window.location.href,
          display: "standalone",
          background_color: "#0B3D7A",
          theme_color: "#0B3D7A",
          icons: [
            { src: iconUrl, sizes: "192x192", type: "image/png" },
            { src: iconUrl, sizes: "512x512", type: "image/png" },
          ],
        };
        const manifestHref = "data:application/manifest+json," + encodeURIComponent(JSON.stringify(manifest));
        let manifestLink = document.querySelector('link[rel="manifest"]');
        if (!manifestLink) {
          manifestLink = document.createElement("link");
          manifestLink.setAttribute("rel", "manifest");
          document.head.appendChild(manifestLink);
        }
        manifestLink.setAttribute("href", manifestHref);
      }
    } catch {}
  }, []);

  // 초기 프로필 로드 (개인 저장소)
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("profile", false);
        if (res && res.value) {
          setProfile(JSON.parse(res.value));
          setMode("student");
        } else {
          setMode("login");
        }
      } catch {
        setMode("login");
      }
    })();
  }, []);

  // 학년 변경 시 반 옵션 갱신
  useEffect(() => {
    const classesForGrade = Array.from(
      new Set(STUDENTS.filter((s) => s.grade === selectedGrade).map((s) => s.classNum))
    ).sort((a, b) => a - b);
    if (!classesForGrade.includes(selectedClass)) {
      setSelectedClass(classesForGrade[0] ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGrade]);

  // 반 변경 시 번호 옵션 갱신
  useEffect(() => {
    const numbersForClass = Array.from(
      new Set(STUDENTS.filter((s) => s.grade === selectedGrade && s.classNum === selectedClass).map((s) => s.number))
    ).sort((a, b) => a - b);
    if (!numbersForClass.includes(selectedNumber)) {
      setSelectedNumber(numbersForClass[0] ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGrade, selectedClass]);

  const classOptions = Array.from(
    new Set(STUDENTS.filter((s) => s.grade === selectedGrade).map((s) => s.classNum))
  ).sort((a, b) => a - b);
  const numberOptions = Array.from(
    new Set(STUDENTS.filter((s) => s.grade === selectedGrade && s.classNum === selectedClass).map((s) => s.number))
  ).sort((a, b) => a - b);
  const matchedStudent =
    STUDENTS.find((s) => s.grade === selectedGrade && s.classNum === selectedClass && s.number === selectedNumber) ||
    null;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  const confirmLogin = async () => {
    if (!matchedStudent) return;
    const p = {
      grade: matchedStudent.grade,
      classNum: matchedStudent.classNum,
      number: matchedStudent.number,
      name: matchedStudent.name,
    };
    setProfile(p);
    setMode("student");
    setTab("session");
    try {
      await window.storage.set("profile", JSON.stringify(p), false);
    } catch {}
  };

  const handleLogout = async () => {
    setProfile(null);
    setArrows([]);
    setPhoto(null);
    setMode("login");
    try {
      await window.storage.delete("profile", false);
    } catch {}
  };

  // ---------- 교사 전용 로그인 ----------
  const enterTeacherArea = async () => {
    setTeacherPassInput("");
    setTeacherChecking(true);
    try {
      const session = await window.storage.get("teacherSession", false);
      if (session && session.value === "true") {
        setTeacherChecking(false);
        setMode("teacher");
        return;
      }
    } catch {}
    setTeacherChecking(false);
    setMode("teacherLogin");
  };

  const handleTeacherLogin = async () => {
    if (teacherPassInput === TEACHER_PASSWORD) {
      try {
        await window.storage.set("teacherSession", "true", false);
      } catch {}
      setTeacherPassInput("");
      setMode("teacher");
    } else {
      showToast("비밀번호가 올바르지 않아요");
      setTeacherPassInput("");
    }
  };

  const handleTeacherLogout = async () => {
    try {
      await window.storage.delete("teacherSession", false);
    } catch {}
    setExpandedKey(null);
    setTeacherTab("students");
    setMode(profile ? "student" : "login");
  };

  const handlePhotoFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 480;
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        setPhoto(canvas.toDataURL("image/jpeg", 0.55));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const addArrow = (score) => {
    if (arrows.length >= 6) {
      showToast("한 세트는 최대 6발까지 기록해요");
      return;
    }
    setArrows((a) => [...a, score]);
  };
  const removeArrow = (idx) => setArrows((a) => a.filter((_, i) => i !== idx));
  const resetEnd = () => {
    setArrows([]);
    setPhoto(null);
  };

  const total = arrows.reduce((a, b) => a + b, 0);

  const loadMyRecords = useCallback(async () => {
    if (!profile) return;
    setLoadingMy(true);
    try {
      const list = await window.storage.list("record:", true);
      const keys = (list && list.keys) || [];
      const mine = keys.filter((k) =>
        k.startsWith(`record:${profile.grade}-${profile.classNum}-${profile.number}-`)
      );
      const results = await Promise.all(
        mine.map(async (k) => {
          try {
            const r = await window.storage.get(k, true);
            return r ? { ...JSON.parse(r.value), _key: k } : null;
          } catch {
            return null;
          }
        })
      );
      setMyRecords(results.filter(Boolean).sort((a, b) => b.timestamp - a.timestamp));
    } catch {
      showToast("기록을 불러오지 못했어요");
    } finally {
      setLoadingMy(false);
    }
  }, [profile]);

  const loadAllRecords = useCallback(async () => {
    setLoadingAll(true);
    try {
      const list = await window.storage.list("record:", true);
      const keys = (list && list.keys) || [];
      const results = await Promise.all(
        keys.map(async (k) => {
          try {
            const r = await window.storage.get(k, true);
            return r ? { ...JSON.parse(r.value), _key: k } : null;
          } catch {
            return null;
          }
        })
      );
      setAllRecords(results.filter(Boolean).sort((a, b) => b.timestamp - a.timestamp));
    } catch {
      showToast("기록을 불러오지 못했어요");
    } finally {
      setLoadingAll(false);
    }
  }, []);

  useEffect(() => {
    if (mode === "student" && tab === "history") loadMyRecords();
  }, [mode, tab, loadMyRecords]);

  useEffect(() => {
    if (mode === "teacher" || (mode === "student" && tab === "ranking")) loadAllRecords();
  }, [mode, tab, loadAllRecords]);

  const saveEnd = async () => {
    if (!profile || arrows.length === 0) {
      showToast("최소 1발 이상 기록해 주세요");
      return;
    }
    setSaving(true);
    const record = {
      grade: profile.grade,
      classNum: profile.classNum,
      number: profile.number,
      name: profile.name,
      classDate: selectedDate,
      session: selectedSession,
      arrows,
      total,
      photo: photo || null,
      timestamp: Date.now(),
    };
    try {
      const key = recordKey(profile);
      const ok = await window.storage.set(key, JSON.stringify(record), true);
      if (!ok) throw new Error("save failed");
      showToast("저장되었습니다");
      resetEnd();
      if (tab === "history") loadMyRecords();
    } catch {
      showToast("저장에 실패했어요. 다시 시도해 주세요");
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = async (key) => {
    try {
      const ok = await window.storage.delete(key, true);
      if (!ok) throw new Error("delete failed");
      setAllRecords((rs) => rs.filter((r) => r._key !== key));
      showToast("기록을 삭제했습니다");
    } catch {
      showToast("삭제에 실패했어요");
    }
  };

  // ---------- 파생 데이터 (교사 대시보드) ----------
  const grades = Array.from(new Set(allRecords.map((r) => r.grade))).sort();
  const classes = Array.from(
    new Set(allRecords.filter((r) => filterGrade === "all" || r.grade === filterGrade).map((r) => r.classNum))
  ).sort((a, b) => a - b);
  const filteredAll = allRecords.filter(
    (r) => (filterGrade === "all" || r.grade === filterGrade) && (filterClass === "all" || r.classNum === filterClass)
  );
  const byStudent = {};
  filteredAll.forEach((r) => {
    const key = `${r.grade}-${r.classNum}-${r.number}-${r.name}`;
    if (!byStudent[key]) byStudent[key] = { key, grade: r.grade, classNum: r.classNum, number: r.number, name: r.name, ends: [] };
    byStudent[key].ends.push(r);
  });
  const studentRows = Object.values(byStudent)
    .map((s) => ({
      ...s,
      count: s.ends.length,
      avg: s.ends.reduce((a, e) => a + e.total, 0) / s.ends.length,
      best: Math.max(...s.ends.map((e) => e.total)),
      ends: s.ends.sort((a, b) => b.timestamp - a.timestamp),
    }))
    .sort((a, b) => a.grade - b.grade || a.classNum - b.classNum || a.number - b.number);

  // ---------- 전체 랭킹 ----------
  const rankByStudent = {};
  allRecords.forEach((r) => {
    const key = `${r.grade}-${r.classNum}-${r.number}-${r.name}`;
    if (!rankByStudent[key]) rankByStudent[key] = { key, grade: r.grade, classNum: r.classNum, number: r.number, name: r.name, ends: [] };
    rankByStudent[key].ends.push(r);
  });
  const rankingRows = Object.values(rankByStudent)
    .map((s) => ({
      ...s,
      count: s.ends.length,
      avg: s.ends.reduce((a, e) => a + e.total, 0) / s.ends.length,
      best: Math.max(...s.ends.map((e) => e.total)),
    }))
    .sort((a, b) => b.avg - a.avg);
  const isMe = (s) =>
    !!profile && s.grade === profile.grade && s.classNum === profile.classNum && s.number === profile.number;

  // ---------- 화면 ----------
  return (
    <div className="shell">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        :root{
          --bg:#EEF3FB; --surface:#FFFFFF; --surface2:#F3F6FC; --line:#E1E7F2;
          --navy:#0B3D7A; --navy-dark:#082B58;
          --gold:#E3B23C; --red:#C1402F; --blue:#3E7FA6; --blk:#2B2E33; --wht:#F1ECDF;
          --cream:#16233B; --muted:#6B7A99;
        }
        *{box-sizing:border-box;}
        .shell{ min-height:100vh; background:linear-gradient(180deg,#E9F0FB 0%,#F6F9FD 60%); display:flex; justify-content:center; padding:0; font-family:'Inter',sans-serif; color:var(--cream); }
        .phone{ width:100%; max-width:375px; min-height:100vh; background:var(--bg); position:relative; display:flex; flex-direction:column; }
        .disp{ font-family:'Oswald',sans-serif; }
        .header{ padding:22px 20px 14px; border-bottom:1px solid var(--line); background:var(--surface); }
        .brand{ display:flex; align-items:center; gap:8px; }
        .brand-mark{ width:30px; height:30px; border-radius:50%; background:conic-gradient(var(--wht) 0 20%, var(--blk) 20% 40%, var(--blue) 40% 60%, var(--red) 60% 80%, var(--gold) 80% 100%); border:1px solid var(--line); flex-shrink:0; }
        .brand-title{ font-family:'Oswald',sans-serif; font-size:18px; font-weight:600; letter-spacing:0.3px; color:var(--cream); }
        .brand-sub{ font-size:11px; color:var(--muted); margin-top:1px; }
        .content{ flex:1; padding:18px 20px 28px; overflow-y:auto; }
        .card{ background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:16px; box-shadow:0 6px 18px rgba(11,61,122,0.06); }
        .label{ font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:0.6px; margin-bottom:6px; display:block; }
        .input{ width:100%; background:var(--surface2); border:1px solid var(--line); color:var(--cream); border-radius:10px; padding:11px 12px; font-size:15px; font-family:'Inter',sans-serif; outline:none; }
        .input:focus{ border-color:var(--navy); }
        .select-wrap{ position:relative; }
        .select-native{ appearance:none; -webkit-appearance:none; cursor:pointer; padding-right:34px; font-family:'Oswald',sans-serif; font-weight:600; font-size:16px; }
        .select-chevron{ position:absolute; right:12px; top:50%; transform:translateY(-50%); pointer-events:none; color:var(--muted); }
        .row2{ display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .btn{ border:none; border-radius:12px; padding:14px 16px; font-family:'Oswald',sans-serif; font-size:15px; font-weight:600; letter-spacing:0.3px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; }
        .btn-primary{ background:var(--navy); color:#fff; box-shadow:0 8px 18px rgba(11,61,122,0.25); }
        .btn-primary:disabled{ opacity:0.4; box-shadow:none; }
        .btn-secondary{ background:var(--surface2); color:var(--cream); border:1px solid var(--line); }
        .btn-ghost{ background:transparent; color:var(--muted); border:1px solid var(--line); }
        .field{ margin-bottom:14px; }
        .login-wrap{ padding:30px 20px 40px; display:flex; flex-direction:column; min-height:100vh; position:relative; overflow:hidden; }
        .deco-ring-1{ position:absolute; top:-90px; right:-90px; width:220px; height:220px; border-radius:50%; border:16px solid var(--navy); opacity:0.08; pointer-events:none; }
        .deco-ring-2{ position:absolute; top:-55px; right:-30px; width:150px; height:150px; border-radius:50%; border:3px solid #D9503F; opacity:0.35; pointer-events:none; }
        .grade-tabs{ display:flex; gap:8px; overflow-x:auto; margin-bottom:16px; padding-bottom:2px; position:relative; z-index:1; }
        .grade-chip{ flex:0 0 auto; border:1px solid var(--line); background:var(--surface); color:var(--muted); font-family:'Oswald',sans-serif; font-size:13px; font-weight:600; padding:8px 14px; border-radius:20px; cursor:pointer; white-space:nowrap; }
        .grade-chip.active{ background:var(--navy); border-color:var(--navy); color:#fff; }
        .info-pill{ display:flex; align-items:center; gap:8px; background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:14px 16px; margin-bottom:20px; font-size:13.5px; position:relative; z-index:1; box-shadow:0 4px 14px rgba(11,61,122,0.05); }
        .info-pill b{ font-family:'Oswald',sans-serif; color:var(--navy); font-size:14.5px; }
        .info-pill .dot{ color:var(--line); margin:0 2px; }
        .info-pill .sub{ color:var(--muted); }
        .hero{ text-align:center; margin:6px 0 22px; position:relative; z-index:1; }
        .hero-title{ font-size:24px; font-weight:700; letter-spacing:0.2px; color:var(--cream); }
        .hero-sub{ color:var(--muted); font-size:12.5px; margin-top:6px; line-height:1.5; }
        .link-btn{ background:none; border:none; color:var(--navy); font-size:12.5px; text-decoration:underline; cursor:pointer; padding:6px; }
        .tabbar{ position:sticky; top:0; z-index:5; width:100%; background:var(--surface); border-bottom:1px solid var(--line); display:flex; padding:8px 10px; box-shadow:0 2px 10px rgba(11,61,122,0.05); }
        .tab-btn{ flex:1; background:none; border:none; color:var(--muted); display:flex; flex-direction:column; align-items:center; gap:3px; font-size:10.5px; padding:6px 0; cursor:pointer; white-space:nowrap; }
        .tab-btn.active{ color:var(--navy); }
        .toast{ position:fixed; bottom:78px; left:50%; transform:translateX(-50%); background:var(--cream); border:1px solid var(--navy); color:#fff; padding:10px 16px; border-radius:20px; font-size:13px; z-index:50; box-shadow:0 8px 20px rgba(0,0,0,0.18); }
        .chip-row{ display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
        .chip{ display:flex; align-items:center; gap:6px; background:var(--surface2); border:1px solid var(--line); border-radius:20px; padding:6px 8px 6px 12px; font-family:'Oswald',sans-serif; font-size:14px; font-weight:600; }
        .chip button{ background:none; border:none; color:var(--muted); cursor:pointer; display:flex; }
        .total-box{ display:flex; align-items:baseline; justify-content:space-between; margin-top:14px; padding-top:14px; border-top:1px dashed var(--line); }
        .total-num{ font-family:'Oswald',sans-serif; font-size:34px; font-weight:700; color:var(--gold); }
        .section-title{ font-family:'Oswald',sans-serif; font-size:13px; letter-spacing:1px; text-transform:uppercase; color:var(--muted); margin:22px 0 10px; }
        .photo-box{ position:relative; border-radius:12px; overflow:hidden; border:1px solid var(--line); }
        .photo-box img{ width:100%; display:block; }
        .photo-remove{ position:absolute; top:8px; right:8px; background:rgba(0,0,0,0.55); border:none; color:#fff; border-radius:50%; width:26px; height:26px; display:flex; align-items:center; justify-content:center; cursor:pointer; }
        .cam-btn{ width:100%; border:1.5px dashed var(--line); border-radius:12px; background:var(--surface2); color:var(--muted); padding:22px 10px; display:flex; flex-direction:column; align-items:center; gap:6px; cursor:pointer; font-size:12.5px; }
        .miss-btn{ width:100%; margin-top:14px; background:var(--surface2); border:1px solid var(--line); color:var(--cream); border-radius:11px; padding:12px; font-family:'Oswald',sans-serif; font-weight:600; cursor:pointer; }
        .record-arrows{ font-size:12.5px; color:var(--muted); }
        .empty{ text-align:center; color:var(--muted); font-size:13px; padding:40px 10px; }
        .teacher-header{ display:flex; align-items:center; gap:10px; }
        .icon-btn{ background:var(--surface2); border:1px solid var(--line); color:var(--cream); border-radius:9px; width:34px; height:34px; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
        .select{ background:var(--surface2); border:1px solid var(--line); color:var(--cream); border-radius:9px; padding:9px 10px; font-size:13px; font-family:'Inter',sans-serif; }
        .stu-block{ background:var(--surface); border:1px solid var(--line); border-radius:12px; margin-bottom:8px; overflow:hidden; }
        .stu-row{ padding:12px 14px; display:flex; justify-content:space-between; align-items:center; cursor:pointer; }
        .stu-id{ font-size:11px; color:var(--muted); }
        .stu-name{ font-family:'Oswald',sans-serif; font-size:15px; font-weight:600; margin-top:1px; }
        .stu-stats{ display:flex; align-items:center; gap:8px; }
        .stu-avg{ font-family:'Oswald',sans-serif; font-size:18px; font-weight:700; color:var(--gold); text-align:right; }
        .stu-meta{ font-size:10.5px; color:var(--muted); margin-top:2px; text-align:right; }
        .stu-ends{ border-top:1px solid var(--line); padding:6px 14px 10px; }
        .end-row{ display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--line); }
        .end-row:last-child{ border-bottom:none; }
        .end-info{ font-size:12px; color:var(--muted); }
        .end-total{ font-family:'Oswald',sans-serif; font-weight:700; font-size:15px; color:var(--cream); margin-left:4px; }
        .end-del{ background:none; border:none; color:#C1402F; cursor:pointer; padding:4px; display:flex; }
        .lock-wrap{ padding:60px 24px 40px; display:flex; flex-direction:column; align-items:center; min-height:100vh; }
        .lock-icon{ width:56px; height:56px; border-radius:50%; background:var(--surface2); border:1px solid var(--line); display:flex; align-items:center; justify-content:center; color:var(--navy); margin-bottom:18px; }
        .pass-input{ width:100%; text-align:center; letter-spacing:10px; font-family:'Oswald',sans-serif; font-size:26px; padding:14px 10px; }
        .match-card{ border:1.5px solid var(--navy); border-radius:16px; padding:22px 16px; text-align:center; background:#F5F9FF; margin:18px 0; position:relative; z-index:1; }
        .match-card.empty-match{ border:1.5px dashed var(--line); background:var(--surface2); }
        .match-label{ font-size:12.5px; color:var(--muted); margin-bottom:10px; }
        .match-name{ font-family:'Oswald',sans-serif; font-size:24px; font-weight:700; color:var(--cream); }
        .match-name .suffix{ font-size:13.5px; font-weight:500; color:var(--muted); margin-left:4px; }
        .match-meta{ font-size:12.5px; color:var(--muted); margin-top:8px; }
        .info-box{ background:var(--surface2); border:1px solid var(--line); border-radius:12px; padding:14px 16px; }
        .info-row{ font-size:12.5px; color:var(--muted); line-height:1.9; }
        .session-strip{ display:flex; justify-content:space-between; align-items:center; background:var(--surface2); border:1px solid var(--line); border-radius:10px; padding:9px 12px; margin-bottom:16px; font-size:12.5px; color:var(--cream); }
        .session-strip b{ color:var(--navy); font-family:'Oswald',sans-serif; }
        .date-input{ position:relative; }
        .date-input input[type="date"]{ font-family:'Oswald',sans-serif; font-weight:600; font-size:16px; }
        .rank-row{ display:flex; align-items:center; gap:12px; background:var(--surface); border:1px solid var(--line); border-radius:12px; padding:12px 14px; margin-bottom:8px; }
        .rank-row.me{ border-color:var(--navy); background:#F5F9FF; }
        .rank-num{ width:28px; height:28px; border-radius:50%; background:var(--surface2); color:var(--muted); display:flex; align-items:center; justify-content:center; font-family:'Oswald',sans-serif; font-weight:700; font-size:13px; flex-shrink:0; }
        .rank-num.top1{ background:var(--gold); color:#3A2A05; }
        .rank-num.top2{ background:#CBD5E3; color:#2B3348; }
        .rank-num.top3{ background:#D9A066; color:#3A2408; }
        .rank-name-row{ display:flex; align-items:center; gap:6px; }
        .me-badge{ font-size:9.5px; background:var(--navy); color:#fff; padding:2px 6px; border-radius:8px; font-family:'Oswald',sans-serif; }
      `}</style>

      <div className="phone">
        {mode === "login" && (
          <div className="login-wrap">
            <div className="deco-ring-1" />
            <div className="deco-ring-2" />

            <div className="hero">
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                <TargetDial onPick={() => {}} size={80} />
              </div>
              <div className="disp hero-title">스마트 양궁 훈련</div>
              <div className="hero-sub">
                학년을 고른 뒤 반과 번호를 선택하면
                <br />
                본인 이름을 확인하고 로그인할 수 있어요
              </div>
            </div>

            <div className="grade-tabs">
              {availableGrades.map((g) => (
                <button
                  key={g}
                  className={`grade-chip ${selectedGrade === g ? "active" : ""}`}
                  onClick={() => setSelectedGrade(g)}
                >
                  {g}학년
                </button>
              ))}
            </div>

            <div className="info-pill">
              🏹 <b>{selectedGrade}학년</b>
              <span className="dot">·</span>
              <span className="sub">반과 번호를 선택하세요</span>
            </div>

            <div className="row2 field">
              <div>
                <label className="label">반</label>
                <div className="select-wrap">
                  <select
                    className="input select-native"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(Number(e.target.value))}
                  >
                    {classOptions.length === 0 && <option value="">-</option>}
                    {classOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}반
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="select-chevron" />
                </div>
              </div>
              <div>
                <label className="label">번호</label>
                <div className="select-wrap">
                  <select
                    className="input select-native"
                    value={selectedNumber}
                    onChange={(e) => setSelectedNumber(Number(e.target.value))}
                  >
                    {numberOptions.length === 0 && <option value="">-</option>}
                    {numberOptions.map((n) => (
                      <option key={n} value={n}>
                        {n}번
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="select-chevron" />
                </div>
              </div>
            </div>

            {matchedStudent ? (
              <div className="match-card">
                <div className="match-label">이 학생이 맞나요?</div>
                <div className="match-name">
                  {matchedStudent.name}
                  <span className="suffix">학생</span>
                </div>
                <div className="match-meta">
                  {matchedStudent.grade}학년 {matchedStudent.classNum}반 {matchedStudent.number}번
                </div>
              </div>
            ) : (
              <div className="match-card empty-match">
                <div className="match-label" style={{ marginBottom: 0 }}>
                  선택한 조건과 일치하는
                  <br />
                  학생 정보가 없어요
                </div>
              </div>
            )}

            <button className="btn btn-primary" style={{ width: "100%" }} disabled={!matchedStudent} onClick={confirmLogin}>
              ✅ 맞아요! 로그인
            </button>

            <div style={{ flex: 1 }} />
            <div style={{ textAlign: "center", fontSize: 11, color: "var(--muted)", marginBottom: 10, lineHeight: 1.6 }}>
              📲 브라우저 메뉴에서 "홈 화면에 추가"를 하면
              <br />
              앱처럼 아이콘으로 열 수 있어요
            </div>
            <div style={{ textAlign: "center" }}>
              <button className="link-btn" onClick={enterTeacherArea} disabled={teacherChecking}>
                교사이신가요? 전용 로그인으로 이동
              </button>
            </div>
          </div>
        )}

        {mode === "teacherLogin" && (
          <div className="lock-wrap">
            <button
              className="icon-btn"
              style={{ alignSelf: "flex-start", marginBottom: 30 }}
              onClick={() => setMode(profile ? "student" : "login")}
            >
              <ChevronLeft size={18} />
            </button>
            <div className="lock-icon">
              <Lock size={22} />
            </div>
            <div className="disp hero-title" style={{ fontSize: 20, marginBottom: 6 }}>
              교사 전용 로그인
            </div>
            <div className="hero-sub" style={{ marginBottom: 26 }}>
              비밀번호를 입력하면 전체 학생 기록을
              <br />
              조회하고 관리할 수 있어요
            </div>
            <input
              className="input pass-input"
              type="password"
              inputMode="numeric"
              maxLength={8}
              placeholder="••••"
              value={teacherPassInput}
              onChange={(e) => setTeacherPassInput(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && handleTeacherLogin()}
              autoFocus
            />
            <button
              className="btn btn-primary"
              style={{ width: "100%", marginTop: 16 }}
              onClick={handleTeacherLogin}
              disabled={!teacherPassInput}
            >
              입장하기
            </button>
          </div>
        )}

        {mode === "student" && profile && (
          <>
            <div className="header">
              <div className="brand" style={{ justifyContent: "space-between" }}>
                <div className="brand" style={{ gap: 10 }}>
                  <div className="brand-mark" />
                  <div>
                    <div className="brand-title">{profile.name}</div>
                    <div className="brand-sub">
                      {profile.grade}학년 {profile.classNum}반 {profile.number}번
                    </div>
                  </div>
                </div>
                <button className="icon-btn" onClick={handleLogout} aria-label="로그아웃">
                  <LogOut size={16} />
                </button>
              </div>
            </div>

            <div className="tabbar">
              <button className={`tab-btn ${tab === "session" ? "active" : ""}`} onClick={() => setTab("session")}>
                <Calendar size={17} /> 차시
              </button>
              <button className={`tab-btn ${tab === "record" ? "active" : ""}`} onClick={() => setTab("record")}>
                <Target size={17} /> 기록하기
              </button>
              <button className={`tab-btn ${tab === "ranking" ? "active" : ""}`} onClick={() => setTab("ranking")}>
                <Trophy size={17} /> 랭킹
              </button>
              <button className={`tab-btn ${tab === "history" ? "active" : ""}`} onClick={() => setTab("history")}>
                <HistoryIcon size={17} /> 내 기록
              </button>
            </div>

            <div className="content">
              {tab === "session" && (
                <>
                  <div className="section-title">차시 설정</div>
                  <div className="card" style={{ marginBottom: 16 }}>
                    <div className="field date-input">
                      <label className="label">수업 날짜</label>
                      <input
                        type="date"
                        className="input"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label">차시 선택</label>
                      <div className="select-wrap">
                        <select
                          className="input select-native"
                          value={selectedSession}
                          onChange={(e) => setSelectedSession(Number(e.target.value))}
                        >
                          {SESSIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}차시
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="select-chevron" />
                      </div>
                    </div>
                  </div>

                  <button className="btn btn-primary" style={{ width: "100%" }} onClick={() => setTab("record")}>
                    <Camera size={16} /> 촬영 시작
                  </button>

                  <div className="info-box" style={{ marginTop: 16 }}>
                    <div className="info-row">▸ 선택한 날짜·차시로 기록이 저장돼요</div>
                    <div className="info-row">▸ 하루에 여러 차시를 각각 기록할 수 있어요</div>
                    <div className="info-row">▸ 저장된 기록은 선생님이 바로 확인할 수 있어요</div>
                  </div>
                </>
              )}

              {tab === "record" && (
                <>
                  <div className="session-strip">
                    <span>
                      📅 <b>{selectedDate}</b> · <b>{selectedSession}차시</b>
                    </span>
                    <button className="link-btn" onClick={() => setTab("session")}>
                      변경
                    </button>
                  </div>

                  <div className="section-title">과녁 촬영</div>
                  {!photo ? (
                    <button className="cam-btn" onClick={() => fileInputRef.current && fileInputRef.current.click()}>
                      <Camera size={22} />
                      촬영하거나 사진 선택하기
                    </button>
                  ) : (
                    <div className="photo-box">
                      <img src={photo} alt="과녁 사진" />
                      <button className="photo-remove" onClick={() => setPhoto(null)}>
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    style={{ display: "none" }}
                    onChange={handlePhotoFile}
                  />

                  <div className="section-title">점수 입력</div>
                  <div className="card">
                    <TargetDial onPick={addArrow} />
                    <button className="miss-btn" onClick={() => addArrow(0)}>
                      빗나감 (0점)
                    </button>

                    {arrows.length > 0 && (
                      <div className="chip-row">
                        {arrows.map((s, i) => (
                          <div className="chip" key={i}>
                            {s === 0 ? "M" : s}
                            <button onClick={() => removeArrow(i)} aria-label="삭제">
                              <X size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="total-box">
                      <div>
                        <div className="label" style={{ marginBottom: 2 }}>
                          이번 세트 합계 ({arrows.length}발)
                        </div>
                      </div>
                      <div className="total-num">{total}</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                    <button className="btn btn-ghost" style={{ flex: "0 0 auto" }} onClick={resetEnd}>
                      <RotateCcw size={15} />
                    </button>
                    <button
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      disabled={arrows.length === 0 || saving}
                      onClick={saveEnd}
                    >
                      <Check size={16} /> {saving ? "저장 중..." : "세트 저장"}
                    </button>
                  </div>
                </>
              )}

              {tab === "history" && (
                <>
                  <div className="section-title">내 기록</div>
                  {loadingMy && <div className="empty">불러오는 중...</div>}
                  {!loadingMy && myRecords.length === 0 && (
                    <div className="empty">
                      아직 저장된 기록이 없어요.
                      <br />
                      촬영 탭에서 첫 세트를 기록해 보세요.
                    </div>
                  )}
                  {!loadingMy &&
                    myRecords.map((r) => (
                      <div className="stu-block" key={r._key} style={{ padding: "13px 14px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                          <span className="stu-id">
                            {r.classDate ? `${r.classDate} · ${r.session}차시` : fmtTime(r.timestamp)}
                          </span>
                          <span className="end-total" style={{ fontSize: 18, color: "var(--gold)" }}>
                            {r.total}점
                          </span>
                        </div>
                        <div className="record-arrows">{r.arrows.map((a) => (a === 0 ? "M" : a)).join(" · ")}</div>
                      </div>
                    ))}
                </>
              )}

              {tab === "ranking" && (
                <>
                  <div className="section-title">전체 랭킹</div>
                  {loadingAll && <div className="empty">불러오는 중...</div>}
                  {!loadingAll && rankingRows.length === 0 && <div className="empty">아직 기록이 없어요.</div>}
                  {!loadingAll &&
                    rankingRows.map((s, i) => (
                      <div className={`rank-row ${isMe(s) ? "me" : ""}`} key={s.key}>
                        <div className={`rank-num ${i === 0 ? "top1" : i === 1 ? "top2" : i === 2 ? "top3" : ""}`}>
                          {i + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div className="rank-name-row">
                            <span className="stu-name">{s.name}</span>
                            {isMe(s) && <span className="me-badge">나</span>}
                          </div>
                          <div className="stu-id">
                            {s.grade}학년 {s.classNum}반 {s.number}번
                          </div>
                        </div>
                        <div className="stu-stats">
                          <div>
                            <div className="stu-avg">{s.avg.toFixed(1)}</div>
                            <div className="stu-meta">
                              평균 · {s.count}세트 · 최고 {s.best}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </>
              )}
            </div>
          </>
        )}

        {mode === "teacher" && (
          <>
            <div className="header">
              <div className="teacher-header" style={{ justifyContent: "space-between" }}>
                <div className="teacher-header">
                  <button className="icon-btn" onClick={() => setMode(profile ? "student" : "login")}>
                    <ChevronLeft size={18} />
                  </button>
                  <div>
                    <div className="brand-title">교사 대시보드</div>
                    <div className="brand-sub">전체 학생 기록 · 관리</div>
                  </div>
                </div>
                <button className="icon-btn" onClick={handleTeacherLogout} aria-label="교사 로그아웃">
                  <LogOut size={16} />
                </button>
              </div>
            </div>
            <div className="content">
              <div className="grade-tabs" style={{ marginBottom: 14 }}>
                <button
                  className={`grade-chip ${teacherTab === "students" ? "active" : ""}`}
                  onClick={() => setTeacherTab("students")}
                >
                  학생별 기록
                </button>
                <button
                  className={`grade-chip ${teacherTab === "ranking" ? "active" : ""}`}
                  onClick={() => setTeacherTab("ranking")}
                >
                  전체 랭킹
                </button>
              </div>

              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <select
                  className="select"
                  style={{ flex: 1 }}
                  value={filterGrade}
                  onChange={(e) => {
                    setFilterGrade(e.target.value);
                    setFilterClass("all");
                  }}
                >
                  <option value="all">전체 학년</option>
                  {grades.map((g) => (
                    <option key={g} value={g}>
                      {g}학년
                    </option>
                  ))}
                </select>
                <select className="select" style={{ flex: 1 }} value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
                  <option value="all">전체 반</option>
                  {classes.map((c) => (
                    <option key={c} value={c}>
                      {c}반
                    </option>
                  ))}
                </select>
              </div>

              {loadingAll && <div className="empty">불러오는 중...</div>}
              {!loadingAll && studentRows.length === 0 && <div className="empty">아직 저장된 기록이 없어요.</div>}

              {!loadingAll && teacherTab === "students" &&
                studentRows.map((s) => (
                  <div className="stu-block" key={s.key}>
                    <div className="stu-row" onClick={() => setExpandedKey(expandedKey === s.key ? null : s.key)}>
                      <div>
                        <div className="stu-id">
                          {s.grade}학년 {s.classNum}반 {s.number}번
                        </div>
                        <div className="stu-name">{s.name}</div>
                      </div>
                      <div className="stu-stats">
                        <div>
                          <div className="stu-avg">{s.avg.toFixed(1)}</div>
                          <div className="stu-meta">
                            평균 · {s.count}세트 · 최고 {s.best}
                          </div>
                        </div>
                        <ChevronDown
                          size={16}
                          color="var(--muted)"
                          style={{
                            transform: expandedKey === s.key ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.15s",
                            flexShrink: 0,
                          }}
                        />
                      </div>
                    </div>
                    {expandedKey === s.key && (
                      <div className="stu-ends">
                        {s.ends.map((e) => (
                          <div className="end-row" key={e._key}>
                            <div>
                              <span className="end-info">
                                {e.classDate ? `${e.classDate} · ${e.session}차시` : fmtTime(e.timestamp)}
                              </span>
                              <span className="end-total">{e.total}점</span>
                              <div className="end-info" style={{ marginTop: 2 }}>
                                {e.arrows.map((a) => (a === 0 ? "M" : a)).join(" · ")}
                              </div>
                            </div>
                            <button className="end-del" onClick={() => deleteRecord(e._key)} aria-label="기록 삭제">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

              {!loadingAll && teacherTab === "ranking" &&
                [...studentRows]
                  .sort((a, b) => b.avg - a.avg)
                  .map((s, i) => (
                    <div className="rank-row" key={s.key}>
                      <div className={`rank-num ${i === 0 ? "top1" : i === 1 ? "top2" : i === 2 ? "top3" : ""}`}>
                        {i + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="stu-name">{s.name}</div>
                        <div className="stu-id">
                          {s.grade}학년 {s.classNum}반 {s.number}번
                        </div>
                      </div>
                      <div className="stu-stats">
                        <div>
                          <div className="stu-avg">{s.avg.toFixed(1)}</div>
                          <div className="stu-meta">
                            평균 · {s.count}세트 · 최고 {s.best}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
            </div>
          </>
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}
