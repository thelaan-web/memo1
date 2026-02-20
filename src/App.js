import { useState, useEffect } from 'react';
import './App.css';

const STORAGE_KEY = 'memo-app-memos';

const CARD_ACCENTS = [
  'from-amber-50 to-orange-50 border-l-amber-400',
  'from-sky-50 to-blue-50 border-l-sky-400',
  'from-emerald-50 to-teal-50 border-l-emerald-400',
  'from-violet-50 to-purple-50 border-l-violet-400',
  'from-rose-50 to-pink-50 border-l-rose-400',
];

function loadMemos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveMemos(memos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
}

function getAccent(index) {
  return CARD_ACCENTS[index % CARD_ACCENTS.length];
}

function App() {
  const [memos, setMemos] = useState(loadMemos);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [draftText, setDraftText] = useState('');

  useEffect(() => {
    saveMemos(memos);
  }, [memos]);

  const filteredMemos = searchQuery.trim()
    ? memos.filter(
        (m) =>
          m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : memos;

  const displayMemos =
    editingId != null
      ? (() => {
          const editingMemo = memos.find((m) => m.id === editingId);
          const inFiltered = filteredMemos.some((m) => m.id === editingId);
          if (editingMemo && !inFiltered) {
            return [editingMemo, ...filteredMemos];
          }
          return filteredMemos;
        })()
      : filteredMemos;

  const addMemo = () => {
    const text = draftText.trim();
    if (!text) return;
    setSearchQuery('');
    const hasNewline = text.includes('\n');
    const firstLine = hasNewline ? text.split('\n')[0] : text;
    const rest = hasNewline ? text.slice(firstLine.length + 1).trim() : '';
    const newMemo = {
      id: Date.now(),
      title: firstLine,
      content: rest,
      createdAt: new Date().toISOString(),
    };
    setMemos((prev) => [newMemo, ...prev]);
    setDraftText('');
  };

  const startEdit = (id) => {
    setEditingId(id);
  };

  const saveMemo = (id, title, content) => {
    setMemos((prev) =>
      prev.map((m) => (m.id === id ? { ...m, title, content } : m))
    );
    setEditingId(null);
  };

  const deleteMemo = (id) => {
    setMemos((prev) => prev.filter((m) => m.id !== id));
    if (editingId === id) setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50/80 to-violet-100">
      <header className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 shadow-xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.06\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-80" />
        <div className="container relative mx-auto px-4 py-8 max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-sm md:text-3xl">
            메모 앱
          </h1>
          <p className="mt-1 text-indigo-200 text-sm md:text-base">
            생각을 적어두고 언제든 꺼내 보세요
          </p>
          <div className="mt-6">
            <input
              type="text"
              className="w-full rounded-xl border-2 border-white/40 bg-white/95 px-4 py-3.5 text-gray-800 shadow-lg placeholder:text-gray-500 focus:border-amber-300 focus:bg-amber-50/80 focus:outline-none focus:shadow-[0_0_0_3px_rgba(251,191,36,0.35)] transition"
              placeholder="메모 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="mt-5 rounded-2xl bg-white/15 p-5 shadow-xl backdrop-blur-sm ring-1 ring-white/20">
            <textarea
              className="w-full resize-y rounded-xl border-2 border-white/40 bg-white/95 px-4 py-3.5 text-gray-800 shadow-md placeholder:text-gray-500 focus:border-amber-300 focus:bg-amber-50/80 focus:outline-none focus:shadow-[0_0_0_3px_rgba(251,191,36,0.35)] transition min-h-[88px]"
              placeholder="새 메모를 작성하세요..."
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={3}
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                className="rounded-xl bg-amber-400 px-5 py-2.5 font-semibold text-gray-900 shadow-lg shadow-amber-900/20 hover:bg-amber-300 active:scale-[0.98] transition"
                onClick={addMemo}
              >
                새 메모
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {displayMemos.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/90 py-16 text-center backdrop-blur-sm">
            <p className="mt-4 text-lg font-medium text-slate-600">
              {searchQuery.trim()
                ? '검색 결과가 없어요'
                : '아직 메모가 없어요'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {searchQuery.trim()
                ? '다른 키워드로 검색해 보세요.'
                : '위에서 새 메모를 작성해 보세요!'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {displayMemos.map((memo, index) => (
              <MemoCard
                key={memo.id}
                memo={memo}
                index={index}
                isEditing={editingId === memo.id}
                onEdit={() => startEdit(memo.id)}
                onSave={saveMemo}
                onDelete={() => deleteMemo(memo.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function MemoCard({ memo, index, isEditing, onEdit, onSave, onDelete }) {
  const [title, setTitle] = useState(memo.title);
  const [content, setContent] = useState(memo.content);
  const accent = getAccent(index);

  useEffect(() => {
    if (isEditing) {
      setTitle(memo.title);
      setContent(memo.content);
    }
  }, [isEditing, memo.id, memo.title, memo.content]);

  if (isEditing) {
    return (
      <div className="rounded-2xl border-l-4 border-violet-500 bg-violet-50/70 p-6 shadow-xl border border-violet-100">
        <input
          type="text"
          className="mb-3 w-full rounded-lg border-2 border-violet-200 bg-white/80 px-4 py-2.5 text-lg font-semibold text-violet-900 placeholder:text-violet-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:shadow-[0_0_0_3px_rgba(139,92,246,0.25)] transition"
          placeholder="제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
        <textarea
          className="mb-4 w-full resize-y rounded-lg border-2 border-violet-200 bg-white/80 px-4 py-2.5 text-violet-900 placeholder:text-violet-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:shadow-[0_0_0_3px_rgba(139,92,246,0.25)] transition min-h-[140px]"
          placeholder="내용을 입력하세요..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
        />
        <button
          type="button"
          className="rounded-xl bg-violet-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-violet-900/25 hover:bg-violet-500 active:scale-[0.98] transition"
          onClick={() => onSave(memo.id, title, content)}
        >
          저장
        </button>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border-l-4 bg-gradient-to-br ${accent} p-5 shadow-lg shadow-slate-200/80 transition-all hover:shadow-xl hover:shadow-slate-300/60 hover:-translate-y-0.5`}
    >
      <h3 className="text-lg font-bold text-slate-800 mb-2">
        {memo.title || '(제목 없음)'}
      </h3>
      <p className="mb-4 text-slate-600 whitespace-pre-wrap break-words memo-content leading-relaxed">
        {memo.content || '(내용 없음)'}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-lg bg-emerald-500 px-3.5 py-2 text-sm font-medium text-white shadow shadow-emerald-900/20 hover:bg-emerald-600 active:scale-[0.98] transition"
          onClick={onEdit}
        >
          수정
        </button>
        <button
          type="button"
          className="rounded-lg bg-slate-100 px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-red-500 hover:text-white active:scale-[0.98] transition"
          onClick={onDelete}
        >
          삭제
        </button>
      </div>
    </div>
  );
}

export default App;
