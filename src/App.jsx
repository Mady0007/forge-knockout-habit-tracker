import { AtomicProvider } from "./store/AtomicContext.jsx";
import { useRoute } from "./lib/router.js";
import NavShell from "./components/layout/NavShell.jsx";
import HomePage from "./pages/HomePage.jsx";
import HabitsPage from "./pages/HabitsPage.jsx";
import LifestylePage from "./pages/LifestylePage.jsx";
import InsightsPage from "./pages/InsightsPage.jsx";
import ChallengesPage from "./pages/ChallengesPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

const PAGES = {
  home: HomePage,
  habits: HabitsPage,
  lifestyle: LifestylePage,
  insights: InsightsPage,
  challenges: ChallengesPage,
  profile: ProfilePage,
};

function AppShell() {
  const route = useRoute();
  const Page = PAGES[route.path] || HomePage;

  return (
    <NavShell route={route}>
      <Page params={route.params} />
    </NavShell>
  );
}

export default function App() {
  return (
    <AtomicProvider>
      <AppShell />
    </AtomicProvider>
  );
}
