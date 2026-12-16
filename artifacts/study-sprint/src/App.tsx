import { PaperViewerPage, PapersPage } from '@/pages/papers';
import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { DesmosPage } from '@/components/desmos';
import { StudyShell } from '@/components/study-shell';
import { Dashboard, GameBoot, LanguagePage, ReminderNudge, ReviewPage, SettingsPage, SubjectDetailPage, SubjectsPage } from '@/pages/study-pages';
import { LearnPage, LessonPage } from '@/pages/learn';
import { FocusPage } from '@/pages/focus';
import { HowToLearnPage } from '@/pages/how-to-learn';
import { NotebookPage } from '@/pages/notebook';
import { CelebrationLayer } from '@/components/celebrate';
import { AppBoot } from '@/components/app-boot';
import { VideoOverlay } from '@/components/video-overlay';
import { PastPapersPage } from '@/pages/past-papers';
import { NotePage, NotesIndexPage } from '@/pages/notes';
import { QuestionsPage } from '@/pages/questions';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

function Router() {
  return (
    // Keep a shared shell (sidebar, navbar) outside the boundary so it
    // survives a page crash.
    <RoutedErrorBoundary>
      <StudyShell>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/learn" component={LearnPage} />
          <Route path="/lesson" component={LessonPage} />
          <Route path="/focus" component={FocusPage} />
          <Route path="/how-to-learn" component={HowToLearnPage} />
          <Route path="/notebook" component={NotebookPage} />
          <Route path="/review" component={ReviewPage} />
          <Route path="/subjects" component={SubjectsPage} />
          <Route path="/subjects/:subjectId" component={SubjectDetailPage} />
          <Route path="/language" component={LanguagePage} />
          <Route path="/past-papers" component={PastPapersPage} />
          <Route path="/notes" component={NotesIndexPage} />
          <Route path="/notes/:noteId" component={NotePage} />
          <Route path="/questions" component={QuestionsPage} />
          <Route path="/papers" component={PapersPage} />
          <Route path="/papers/:paperId" component={PaperViewerPage} />
          <Route path="/desmos" component={DesmosPage} />
          <Route path="/settings" component={SettingsPage} />
          <Route component={NotFound} />
        </Switch>
      </StudyShell>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
          <ReminderNudge />
          <GameBoot />
          <AppBoot />
        </WouterRouter>
        <CelebrationLayer />
        <VideoOverlay />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
