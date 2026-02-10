
import React, { useState, useEffect } from 'react';
import { AppView, UserPreferences } from './types';
import LandingPage from './components/LandingPage';
import OnboardingFlow from './components/OnboardingFlow';
import Dashboard from './components/Dashboard';
import ProfileSettings from './components/ProfileSettings';
import ProgressTracking from './components/ProgressTracking';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LegalPage from './components/LegalPage';
import Auth from './components/Auth';
import { auth } from './firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { getUserPreferences } from './services/firestoreService';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.LANDING);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [preferences, setPreferences] = useState<Partial<UserPreferences>>({});
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
        // Load user preferences from Firestore
        try {
          const savedPreferences = await getUserPreferences(u.uid);
          if (savedPreferences) {
            setPreferences(savedPreferences);
            setView(AppView.DASHBOARD);
          } else {
            // No preferences found, show onboarding
            setView(AppView.ONBOARDING);
          }
        } catch (error) {
          console.error('Error loading preferences:', error);
          setView(AppView.ONBOARDING);
        }
      } else {
        setUser(null);
      }
    });
    return () => unsub();
  }, []);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleOnboardingComplete = (data: UserPreferences) => {
    setPreferences(data);
    setView(AppView.DASHBOARD);
  };

  const navigateTo = (newView: AppView) => {
    setView(newView);
    setIsSidebarOpen(false);
    window.scrollTo(0, 0);
  };

  const handleScrollToSection = (sectionId: string) => {
    if (view !== AppView.LANDING) {
      setView(AppView.LANDING);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setPreferences({});
      setIsSidebarOpen(false);
      window.scrollTo(0, 0);
      // auth state listener will update user to null and show Auth page
    } catch (e) {
      console.error('Sign out error:', e);
    }
  };

  const handleLegalNavigate = (type: 'PRIVACY' | 'TERMS' | 'COOKIES') => {
    if (type === 'PRIVACY') navigateTo(AppView.PRIVACY);
    if (type === 'TERMS') navigateTo(AppView.TERMS);
    if (type === 'COOKIES') navigateTo(AppView.COOKIES);
  };

  const currentYearDate = "Feb 10, 2026";

  // If user is not logged in, show Auth page only
  if (!user) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-white flex flex-col transition-colors duration-300">
        <Auth onSuccess={() => setView(AppView.DASHBOARD)} />
      </div>
    );
  }

  // If user is logged in, show the full app
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-white flex flex-col transition-colors duration-300">
      <Navbar 
        onMenuClick={toggleSidebar} 
        onProfileClick={() => navigateTo(AppView.PROFILE)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        currentView={view}
        onNavigateHome={() => navigateTo(AppView.LANDING)}
        onSectionClick={handleScrollToSection}
      />

      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        onNavigate={navigateTo}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full relative">
        {view === AppView.LANDING && (
          <LandingPage onGetStarted={() => setView(AppView.ONBOARDING)} />
        )}
        {view === AppView.ONBOARDING && (
          <OnboardingFlow onComplete={handleOnboardingComplete} onCancel={() => setView(AppView.LANDING)} />
        )}
        {view === AppView.DASHBOARD && (
          <Dashboard 
            preferences={preferences as UserPreferences} 
            onGenerateNewPlan={() => setView(AppView.ONBOARDING)}
          />
        )}
        {view === AppView.PROGRESS && (
          <div className="max-w-6xl mx-auto px-4 py-8">
            <button
              onClick={() => navigateTo(AppView.DASHBOARD)}
              className="mb-6 px-4 py-2 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-8">Your Progress</h1>
            <ProgressTracking 
              dailyCalorieGoal={(preferences as UserPreferences)?.mealsPerDay ? 2000 : 2000}
              waterLitres={(preferences as UserPreferences)?.waterIntake || 3}
            />
          </div>
        )}
        {view === AppView.PROFILE && (
          <ProfileSettings 
            preferences={preferences as UserPreferences} 
            onViewPlans={() => handleScrollToSection('pricing-section')}
          />
        )}
        {view === AppView.HELP && (
          <LegalPage 
            title="Help Centre"
            lastUpdated={currentYearDate}
            sections={[
              { title: "Getting Started", content: "To start your wellness journey, click 'Get Started Free' on the home page and follow the multi-step profile builder. Our AI will analyze your inputs to create a custom plan." },
              { title: "Personalizing Meals", content: "Our AI uses your regional preference (South India, North India, Western, etc.) to generate recipes that match your local palate. You can update these at any time in your Profile Settings." },
              { title: "Understanding Metrics", content: "The Dashboard tracks Calories (Kcal), Protein, Carbs, and Fats. These are calculated based on your height, weight, age, and activity level using the Mifflin-St Jeor Equation." },
              { title: "Dietary Restrictions", content: "If you have severe allergies, please ensure they are checked in your profile. Our AI filters ingredients to ensure your safety." },
              { title: "Subscription Queries", content: "Free users get basic planning. Pro and Family users get unlimited AI adjustments, collaborative lists, and deeper cultural recipe variations." }
            ]}
          />
        )}
        {view === AppView.ABOUT && (
          <LegalPage 
            title="About EVS Planner"
            lastUpdated={currentYearDate}
            sections={[
              { title: "Our Mission", content: "At EVS (Eat Veggies and Sleep), we believe health is a balance of high-quality nutrition and restorative rest. Our mission is to make healthy eating effortless through intelligent AI automation." },
              { title: "How It Started", content: "Born from the realization that most diet apps are too generic, EVS Planner was built to understand cultural nuances—like the difference between a South Indian diet and a Western Keto plan." },
              { title: "The Technology", content: "We leverage advanced Generative AI and nutritional databases to provide real-time adjustments to your meal plans based on your feedback and progress." },
              { title: "Our Values", content: "Transparency, personalization, and clinical-level accuracy. We don't just count calories; we plan for wellness." }
            ]}
          />
        )}
        {view === AppView.CONTACT && (
          <LegalPage 
            title="Contact Support"
            lastUpdated={currentYearDate}
            sections={[
              { title: "Technical Support", content: "Email us at support@evsplanner.com for any app issues. Our technical team is available Mon-Fri, 9AM to 6PM." },
              { title: "Nutritional Advice", content: "For specific diet questions, contact our experts at nutrition@evsplanner.com. (Note: Always consult a doctor for medical conditions)." },
              { title: "Mailing Address", content: "EVS Wellness Tech Hub, Bangalore, India - 560001." },
              { title: "Social Connect", content: "Follow us on Instagram @EVSPlanner for daily tips and community support." }
            ]}
          />
        )}
        {view === AppView.PRIVACY && (
          <LegalPage 
            title="Privacy Policy"
            lastUpdated={currentYearDate}
            sections={[
              { title: "Data Collection", content: "We collect health data only to serve personalized plans. Your weight, age, and medical checkboxes are used strictly for AI generation logic." },
              { title: "Data Security", content: "All personal information is encrypted and we do not sell your data to third-party advertisers." }
            ]}
          />
        )}
        {view === AppView.TERMS && (
          <LegalPage title="Terms of Service" lastUpdated={currentYearDate} sections={[{ title: "Usage", content: "By using EVS Planner, you agree to follow our healthy community guidelines. Our generated plans are suggestions and should be verified by a nutritionist if you have chronic health issues." }]} />
        )}
        {view === AppView.COOKIES && (
          <LegalPage title="Cookie Policy" lastUpdated={currentYearDate} sections={[{ title: "What we use", content: "We use cookies to keep you logged in and remember your dark/light mode preference." }]} />
        )}
      </main>

      {(view !== AppView.ONBOARDING) && (
        <Footer 
          onPricingClick={() => handleScrollToSection('pricing-section')} 
          onSectionNavigate={handleScrollToSection}
          onLegalNavigate={handleLegalNavigate}
          onAboutClick={() => navigateTo(AppView.ABOUT)}
          onContactClick={() => navigateTo(AppView.CONTACT)}
        />
      )}
    </div>
  );
};

export default App;
