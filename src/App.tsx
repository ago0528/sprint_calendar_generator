import { useState, useCallback, useEffect, useMemo } from 'react';
import { format, addMonths } from 'date-fns';
import type { CalendarEvent, CalendarConfig } from './types';
import { EditorPanel } from './components/EditorPanel';
import { PreviewCanvas } from './components/PreviewCanvas';
import { EventModal } from './components/EventModal';
import { loadCalendarData, saveCalendarData } from './utils/storage';
import './App.css';

// 더미 데이터 (초기 예시)
const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: '1',
    title: '1차 스프린트',
    type: 'sprint',
    startDate: format(new Date(), 'yyyy-MM-03'),
    endDate: format(new Date(), 'yyyy-MM-14'),
    color: '#10b981',
  },
  {
    id: '2',
    title: 'QA 테스트',
    type: 'qa',
    startDate: format(new Date(), 'yyyy-MM-15'),
    endDate: format(new Date(), 'yyyy-MM-18'),
    color: '#3b82f6',
  },
  {
    id: '3',
    title: 'v1.0.0 배포',
    type: 'release',
    startDate: format(new Date(), 'yyyy-MM-20'),
    color: '#ef4444',
  },
];

function App() {
  const savedData = useMemo(() => loadCalendarData(), []);
  const initialConfig: CalendarConfig = {
    startMonth: format(new Date(), 'yyyy-MM'),
    endMonth: format(addMonths(new Date(), 2), 'yyyy-MM'),
    title: '🚀 2026 Q1 스프린트 일정',
  };

  const [config, setConfig] = useState<CalendarConfig>(() => {
    return savedData?.config ?? initialConfig;
  });
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    return savedData?.events ?? INITIAL_EVENTS;
  });
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<CalendarEvent | undefined>(undefined);
  const [dragRange, setDragRange] = useState<{ startDate: string; endDate: string } | undefined>(undefined);

  // Handle drag create -> Open Modal
  const handleDragCreate = useCallback((startDate: string, endDate: string) => {
    setEditEvent(undefined);
    setDragRange({ startDate, endDate });
    setIsModalOpen(true);
  }, []);

  // Handle event click -> Open Modal for edit
  const handleEventClick = useCallback((event: CalendarEvent) => {
    setDragRange(undefined);
    setEditEvent(event);
    setIsModalOpen(true);
  }, []);

  // Handle save from Modal
  const handleSaveEvent = useCallback((event: CalendarEvent) => {
    setEvents(prev => {
      const exists = prev.some(e => e.id === event.id);
      if (exists) {
        return prev.map(e => e.id === event.id ? event : e);
      }
      return [...prev, event];
    });
  }, []);

  // Handle manual add from EditorPanel
  const handleManualAdd = useCallback((event: CalendarEvent) => {
    setEvents(prev => [...prev, event]);
  }, []);

  // Handle delete
  const handleDeleteEvent = useCallback((id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  }, []);

  const handleImportData = useCallback((importedConfig: CalendarConfig, importedEvents: CalendarEvent[]) => {
    setConfig(importedConfig);
    setEvents(importedEvents);
  }, []);

  useEffect(() => {
    saveCalendarData(config, events);
  }, [config, events]);

  return (
    <div className="min-h-screen bg-slate-100 p-6 font-['Pretendard']">
      <div className="max-w-[1800px] mx-auto">
        <div className="grid grid-cols-12 gap-6">
          {/* Editor Panel - Left */}
          <div className="col-span-12 lg:col-span-3 xl:col-span-2">
            <EditorPanel
              config={config}
              onConfigChange={setConfig}
              onAddEvent={handleManualAdd}
              events={events}
              onImportData={handleImportData}
            />
          </div>

          {/* Preview Canvas - Right */}
          <div className="col-span-12 lg:col-span-9 xl:col-span-10 overflow-x-auto">
            <PreviewCanvas 
              config={config} 
              events={events}
              enableDragCreate={true}
              onDragCreate={handleDragCreate}
              onEventClick={handleEventClick}
              onDeleteEvent={handleDeleteEvent}
            />
          </div>
        </div>
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEvent}
        initialData={dragRange}
        editEvent={editEvent}
      />
    </div>
  );
}

export default App;
