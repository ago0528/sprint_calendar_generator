import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { CalendarEvent, EventType } from '../types';
import { EVENT_TYPE_CONFIG, COLOR_PRESETS, DEFAULT_EVENT_COLORS } from '../types';
import { generateId } from '../utils/calendar';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
  initialData?: {
    startDate: string;
    endDate: string;
  };
  editEvent?: CalendarEvent;
}

// Common input styles
const inputStyles = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all';

export function EventModal({ isOpen, onClose, onSave, initialData, editEvent }: EventModalProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<EventType>('sprint');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [color, setColor] = useState(DEFAULT_EVENT_COLORS.sprint);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editEvent) {
        setTitle(editEvent.title);
        setType(editEvent.type);
        setStartDate(editEvent.startDate);
        setEndDate(editEvent.endDate || '');
        setColor(editEvent.color || DEFAULT_EVENT_COLORS[editEvent.type]);
      } else if (initialData) {
        setTitle('');
        setType('sprint');
        setStartDate(initialData.startDate);
        setEndDate(initialData.endDate);
        setColor(DEFAULT_EVENT_COLORS.sprint);
      }
      setTimeout(() => titleInputRef.current?.focus(), 100);
    }
  }, [isOpen, initialData, editEvent]);

  const handleTypeChange = (newType: EventType) => {
    setType(newType);
    setColor(DEFAULT_EVENT_COLORS[newType]);
  };

  const handleSave = () => {
    if (!title.trim() || !startDate) return;

    const event: CalendarEvent = {
      id: editEvent?.id || generateId(),
      title: title.trim(),
      type,
      startDate,
      endDate: endDate || undefined,
      color,
    };

    onSave(event);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && title.trim() && startDate) {
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4"
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            {editEvent ? '일정 수정' : '새 일정 추가'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {/* 1. Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              일정 제목 <span className="text-red-500">*</span>
            </label>
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="예: 1차 스프린트"
              className={inputStyles}
            />
          </div>

          {/* 2. Event Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              이벤트 유형
            </label>
            <select
              value={type}
              onChange={e => handleTypeChange(e.target.value as EventType)}
              className={inputStyles}
            >
              {Object.entries(EVENT_TYPE_CONFIG).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Color Selection - Separate Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              라벨 색상
            </label>
            <div className="flex items-center gap-2">
              {COLOR_PRESETS.slice(0, 6).map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full transition-all ${
                    color === c
                      ? 'ring-2 ring-offset-2 ring-green-500'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`색상 ${c}`}
                />
              ))}
            </div>
          </div>

          {/* 4. Date Range - Horizontal Layout */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              기간 설정
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className={`${inputStyles} flex-1`}
              />
              <span className="text-gray-400 text-sm">~</span>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className={`${inputStyles} flex-1`}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              * 시작일은 필수입니다
            </p>
          </div>
        </div>

        {/* Footer - Buttons aligned right */}
        <div className="flex justify-end gap-2 px-5 py-4 bg-gray-50 border-t border-gray-100 rounded-b-xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim() || !startDate}
            className="px-5 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {editEvent ? '수정' : '저장'}
          </button>
        </div>
      </div>
    </div>
  );
}
