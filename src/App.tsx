import { useState } from 'react';
import { AuthProvider, useAuth } from './lib/auth';
import { AuthScreen } from './screens/AuthScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ExploreScreen } from './screens/ExploreScreen';
import { ReelsScreen } from './screens/ReelsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { CreateScreen } from './screens/CreateScreen';
import { BottomNav, type View } from './components/BottomNav';
import { TopBar } from './components/TopBar';
import { Loader2 } from 'lucide-react';
import { Logo } from './components/Logo';

type Route =
  | { name: 'tab'; view: View }
  | { name: 'profile'; userId: string }
  | { name: 'messages'; otherId?: string | null }
  | { name: 'notifications' }
  | { name: 'create' };

function Shell() {
  const { user, profile, loading } = useAuth();
  const [tab, setTab] = useState<View>('home');
  const [stack, setStack] = useState<Route[]>([]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-funhub-soft dark:bg-ink-950">
        <div className="flex flex-col items-center gap-3">
          <Logo size={48} withText={false} />
          <Loader2 className="animate-spin text-brand-500" size={22} />
        </div>
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  if (profile && (!profile.interests || profile.interests.length === 0)) {
    return <OnboardingScreen onDone={() => {}} />;
  }

  const current: Route = stack.length > 0 ? stack[stack.length - 1] : { name: 'tab', view: tab };

  const push = (r: Route) => setStack((s) => [...s, r]);
  const pop = () => setStack((s) => (s.length > 0 ? s.slice(0, -1) : s));

  const openProfile = (userId: string) => {
    if (userId === user.id) {
      setTab('profile');
      setStack([]);
      return;
    }
    push({ name: 'profile', userId });
  };

  const openMessages = (otherId?: string | null) => push({ name: 'messages', otherId });
  const openNotifications = () => push({ name: 'notifications' });
  const openCreate = () => push({ name: 'create' });

  const setView = (v: View) => {
    setStack([]);
    setTab(v);
  };

  let content: React.ReactNode;
  if (current.name === 'tab') {
    if (current.view === 'home') {
      content = <HomeScreen onOpenProfile={openProfile} onOpenCreateStory={openCreate} />;
    } else if (current.view === 'explore') {
      content = <ExploreScreen onOpenProfile={openProfile} />;
    } else if (current.view === 'reels') {
      content = <ReelsScreen onOpenProfile={openProfile} />;
    } else if (current.view === 'create') {
      content = <CreateScreen onDone={() => setView('home')} />;
    } else if (current.view === 'profile') {
      content = <ProfileScreen userId={user.id} onOpenMessages={openMessages} />;
    } else {
      content = <HomeScreen onOpenProfile={openProfile} onOpenCreateStory={openCreate} />;
    }
  } else if (current.name === 'profile') {
    content = <ProfileScreen userId={current.userId} onBack={pop} onOpenMessages={openMessages} />;
  } else if (current.name === 'messages') {
    content = (
      <MessagesScreen initialOtherId={current.otherId} onBack={pop} onOpenProfile={openProfile} />
    );
  } else if (current.name === 'notifications') {
    content = <NotificationsScreen onBack={pop} onOpenProfile={openProfile} />;
  } else if (current.name === 'create') {
    content = <CreateScreen onDone={() => setView('home')} />;
  }

  const showTopBar = current.name === 'tab' && current.view === 'home';
  const showBottomNav = current.name === 'tab';

  return (
    <div className="flex min-h-screen flex-col bg-ink-50 dark:bg-ink-950">
      {showTopBar && (
        <TopBar
          view={tab}
          onOpenNotifications={openNotifications}
          onOpenMessages={() => openMessages(null)}
        />
      )}
      <main className="flex-1">{content}</main>
      {showBottomNav && <BottomNav view={tab} setView={setView} />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}

export default App;
