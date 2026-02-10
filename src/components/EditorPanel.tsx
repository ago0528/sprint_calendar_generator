import { useState } from 'react';
import { Plus, Download, Calendar, Upload, FileJson } from 'lucide-react';
import type { CalendarEvent, CalendarConfig, EventType } from '../types';
import { EVENT_TYPE_CONFIG, COLOR_PRESETS, DEFAULT_EVENT_COLORS } from '../types';
import { generateId, formatDateForInput } from '../utils/calendar';
import { createSnapshotBlob, parseSnapshotFileContent } from '../utils/storage';
import html2canvas from 'html2canvas';

interface EditorPanelProps {
  config: CalendarConfig;
  onConfigChange: (config: CalendarConfig) => void;
  onAddEvent: (event: CalendarEvent) => void;
  events: CalendarEvent[];
  onImportData: (config: CalendarConfig, events: CalendarEvent[]) => void;
}

export function EditorPanel({
  config,
  onConfigChange,
  onAddEvent,
  events,
  onImportData,
}: EditorPanelProps) {
  const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({
    title: '',
    type: 'sprint',
    startDate: formatDateForInput(new Date()),
    endDate: '',
    color: DEFAULT_EVENT_COLORS.sprint,
  });
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.startDate || !newEvent.type) return;

    const event: CalendarEvent = {
      id: generateId(),
      title: newEvent.title,
      type: newEvent.type as EventType,
      startDate: newEvent.startDate,
      endDate: newEvent.endDate || undefined,
      color: newEvent.color,
    };

    onAddEvent(event);
    setNewEvent({
      title: '',
      type: 'sprint',
      startDate: formatDateForInput(new Date()),
      endDate: '',
      color: DEFAULT_EVENT_COLORS.sprint,
    });
  };

  const handleExportImage = async () => {
    const target = document.getElementById('capture-target');
    if (!target) {
      console.error('Capture target not found');
      return;
    }

    setIsExporting(true);

    try {
      await document.fonts.ready;

      await new Promise(resolve => requestAnimationFrame(resolve));
      const contentWidth = target.scrollWidth;
      const contentHeight = target.scrollHeight;

      const canvas = await html2canvas(target, {
        scale: 2,
        backgroundColor: '#f1f5f9',
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: contentWidth,
        height: contentHeight,
        windowWidth: contentWidth,
        windowHeight: contentHeight,
        onclone: (clonedDoc) => {
          const clonedTarget = clonedDoc.getElementById('capture-target');
          clonedTarget?.classList.add('export-clone-mode');
        },
        ignoreElements: (element) => {
          return element.getAttribute('data-html2canvas-ignore') === 'true';
        }
      });

      // Create download link
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const fileName = `${config.title || 'sprint-calendar'}.png`;
      link.download = fileName.replace(/[^a-zA-Z0-9가-힣\-_\.]/g, '_');
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to export image:', error);
      alert('이미지 저장에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = () => {
    const blob = createSnapshotBlob(config, events);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `sprint-calendar-data-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (file?: File) => {
    if (!file) return;
    setIsImporting(true);

    try {
      const content = await file.text();
      const snapshot = parseSnapshotFileContent(content);
      onImportData(snapshot.config, snapshot.events);
      alert('JSON 데이터를 불러왔습니다.');
    } catch (error) {
      console.error('Failed to import JSON:', error);
      alert('JSON 파일 형식이 올바르지 않습니다.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
        <Calendar className="w-5 h-5" />
        캘린더 설정
      </h2>

      {/* Config Section */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            캘린더 제목
          </label>
          <input
            type="text"
            value={config.title}
            onChange={e => onConfigChange({ ...config, title: e.target.value })}
            placeholder="예: Q1 스프린트 일정"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Start/End Month - Vertical Layout */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              시작 월
            </label>
            <input
              type="month"
              value={config.startMonth}
              onChange={e => onConfigChange({ ...config, startMonth: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              종료 월
            </label>
            <input
              type="month"
              value={config.endMonth}
              onChange={e => onConfigChange({ ...config, endMonth: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-200 mb-6" />

      {/* Add Event Section - Manual */}
      <h3 className="text-md font-semibold text-slate-700 mb-4">수동 일정 추가</h3>
      <div className="space-y-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
        <input
          type="text"
          value={newEvent.title || ''}
          onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
          placeholder="일정 제목"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
        />

        <div className="flex gap-2">
          <select
            value={newEvent.type || 'sprint'}
            onChange={e => {
              const type = e.target.value as EventType;
              setNewEvent({ ...newEvent, type, color: DEFAULT_EVENT_COLORS[type] });
            }}
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            {Object.entries(EVENT_TYPE_CONFIG).map(([key, val]) => (
              <option key={key} value={key}>
                {val.label}
              </option>
            ))}
          </select>
          
          {/* Color picker */}
          <div className="relative">
            <button
              type="button"
              className="color-swatch"
              style={{ backgroundColor: newEvent.color }}
              onClick={() => setShowColorPicker(!showColorPicker)}
              title="색상 선택"
            />
            {showColorPicker && (
              <div className="absolute right-0 top-full mt-2 p-2 bg-white rounded-lg shadow-lg border grid grid-cols-5 gap-1 z-50 w-[140px]">
                {COLOR_PRESETS.map(color => (
                  <button
                    key={color}
                    className="w-6 h-6 rounded hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      setNewEvent({ ...newEvent, color });
                      setShowColorPicker(false);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Start/End Date - Vertical Layout */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">시작일</label>
            <input
              type="date"
              value={newEvent.startDate || ''}
              onChange={e => setNewEvent({ ...newEvent, startDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">종료일</label>
            <input
              type="date"
              value={newEvent.endDate || ''}
              onChange={e => setNewEvent({ ...newEvent, endDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white"
            />
          </div>
        </div>

        <button
          onClick={handleAddEvent}
          disabled={!newEvent.title || !newEvent.startDate}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          일정 추가
        </button>
      </div>

      <div className="flex-1" />

      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          onClick={handleExportJson}
          className="flex items-center justify-center gap-2 px-3 py-2 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <FileJson className="w-4 h-4" />
          JSON 저장
        </button>
        <label className="flex items-center justify-center gap-2 px-3 py-2 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
          <Upload className="w-4 h-4" />
          {isImporting ? '불러오는 중...' : '불러오기'}
          <input
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              void handleImportJson(file);
              e.currentTarget.value = '';
            }}
          />
        </label>
      </div>

      {/* Export Button */}
      <button
        onClick={handleExportImage}
        disabled={isExporting}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all shadow-md cursor-pointer disabled:opacity-50 mt-4"
      >
        <Download className="w-5 h-5" />
        {isExporting ? '저장 중...' : '이미지로 저장'}
      </button>
    </div>
  );
}
