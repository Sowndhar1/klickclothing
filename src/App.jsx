import { BagProvider } from './context/BagContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import Header from './components/Header';
import BagDialog from './components/BagDialog';
import LandingPage from './pages/LandingPage';
import RunwayPage from './pages/RunwayPage';
import AboutPage from './pages/AboutPage';

function PageView() {
  const { pathname } = useRouter();
  if (pathname === '/runway') return <RunwayPage />;
  if (pathname === '/about') return <AboutPage />;
  return <LandingPage />;
}

export default function App() {
  return (
    <RouterProvider>
      <BagProvider>
        <Header />
        <main>
          <PageView />
        </main>
        <BagDialog />
      </BagProvider>
    </RouterProvider>
  );
}
