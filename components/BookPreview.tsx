
import React from 'react';
import { ResearchJournal } from '../types';

interface BookPreviewProps {
  manuscript: ResearchJournal;
  onUpdate: (m: ResearchJournal) => void;
}

export const BookPreview: React.FC<BookPreviewProps> = ({ manuscript, onUpdate }) => {
  return (
    <div className="journal-container flex flex-col gap-8 max-w-full">
      {/* Title Page */}
      <div className="journal-page bg-white shadow-xl p-16 min-h-[800px] flex flex-col items-start text-left relative rounded-sm print:shadow-none border-t-[10px] border-blue-600">
        <div className="w-full space-y-6">
          <div className="text-blue-600 font-bold text-[10px] uppercase tracking-[4px]">Scientific Report &bull; Confidental</div>
          
          <input 
            className="text-4xl font-bold serif-text border-none w-full focus:ring-0 text-slate-900 leading-tight bg-transparent" 
            value={manuscript.title}
            onChange={(e) => onUpdate({...manuscript, title: e.target.value})}
            placeholder="Tytuł raportu"
          />
          
          <div className="flex items-center gap-4 py-4 border-y border-slate-100">
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
              <i className="fa-solid fa-user-doctor"></i>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lead Scientist</div>
              <input 
                className="text-sm font-bold text-slate-700 border-none p-0 focus:ring-0 w-full" 
                value={manuscript.scientist}
                onChange={(e) => onUpdate({...manuscript, scientist: e.target.value})}
                placeholder="Imię i nazwisko"
              />
            </div>
          </div>
        </div>

        {manuscript.visualAid ? (
          <div className="w-full aspect-video overflow-hidden rounded-sm shadow-md my-10 bg-slate-50 flex items-center justify-center">
            <img src={manuscript.visualAid} alt="Visualization" className="max-w-full max-h-full object-contain" />
          </div>
        ) : (
          <div className="w-full aspect-video bg-slate-50 border border-slate-100 rounded-sm my-10 flex flex-col items-center justify-center text-slate-300 text-xs gap-3">
            <i className="fa-solid fa-microscope text-4xl opacity-20"></i>
            Brak wizualizacji. Użyj przycisku "Wizualizuj" na czacie.
          </div>
        )}

        <div className="mt-auto pt-8 w-full border-t border-slate-100 flex justify-between items-end">
          <div className="text-[10px] text-slate-400 font-mono">
            {new Date().toISOString()} | CHEMLAB-SYS-25
          </div>
          <div className="text-blue-600 text-lg font-bold italic">
            Scientific Journal
          </div>
        </div>
      </div>

      {/* Sections */}
      {manuscript.sections.map((section, idx) => (
        <div key={section.id} className="journal-page bg-white shadow-xl p-16 min-h-[800px] rounded-sm print:shadow-none print:break-before-page">
          <div className="flex items-baseline justify-between mb-8 pb-4 border-b-2 border-slate-900">
            <h3 className="text-xl font-bold text-slate-900 uppercase tracking-tight">
              {idx + 1}. {section.title}
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Section Ref: {section.id.slice(-4)}</span>
          </div>
          
          <div className="serif-text text-slate-800 leading-[1.8] text-justify text-lg space-y-6 whitespace-pre-wrap font-light">
            {section.content}
          </div>
          
          <div className="mt-20 pt-4 border-t border-slate-100 flex justify-between text-[10px] text-slate-400 font-mono">
            <span>© ChemLab AI Studio</span>
            <span>Page {idx + 2}</span>
          </div>
        </div>
      ))}

      {manuscript.sections.length === 0 && (
        <div className="text-center p-20 bg-white/50 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">
          Brak danych pomiarowych. Poproś Dr. Chemikusa o analizę w czacie.
        </div>
      )}
    </div>
  );
};
