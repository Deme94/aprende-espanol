import { HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import { ProgressProvider } from './context/ProgressContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { ReviewPage } from './pages/ReviewPage';
import { PhoneticsPage } from './pages/PhoneticsPage';
import { ConjugationPage } from './pages/ConjugationPage';
import { ProgressPage } from './pages/ProgressPage';
import { TutorPage } from './pages/TutorPage';
import { ExamPage } from './pages/ExamPage';
import { ExamHubPage } from './pages/ExamHubPage';
import { VocabBankPage } from './pages/VocabBankPage';
import { GamesPage } from './pages/GamesPage';
import { PracticePage } from './pages/PracticePage';

export function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lesson/:lessonId" element={<LessonPage />} />
            <Route path="/tutor" element={<TutorPage />} />
            <Route path="/tutor/:unitId" element={<TutorPage />} />
            <Route path="/exam/:level" element={<ExamPage />} />
            <Route path="/exams" element={<ExamHubPage />} />
            <Route path="/vocab" element={<VocabBankPage />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/practice/:level" element={<PracticePage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/phonetics" element={<PhoneticsPage />} />
            <Route path="/conjugation" element={<ConjugationPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </ProgressProvider>
  );
}

export default App;
