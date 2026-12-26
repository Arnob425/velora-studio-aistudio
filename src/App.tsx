import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { Faq } from './components/Faq';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Packages } from './components/Packages';
import { PaymentOrderSection } from './components/PaymentOrderSection';
import { Process } from './components/Process';
import { RecentWork } from './components/RecentWork';
import { Services } from './components/Services';
import { getSupabaseClient } from './lib/supabase';
import { trackEvent } from './lib/tracking';
import type { PackageId } from './types';

export default function App() {
  const [selectedPackageId, setSelectedPackageId] = useState<PackageId>('full-launch-bundle');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const syncSessionAndAdmin = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setUserEmail(null);
      setIsAdmin(false);
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setUserEmail(null);
        setIsAdmin(false);
        setAdminPanelOpen(false);
        return;
      }

      setUserEmail(session.user.email ?? null);

      const { data: adminResult, error } = await supabase.rpc('is_admin');
      if (error) {
        setIsAdmin(false);
        setAdminPanelOpen(false);
      } else {
        const verified = adminResult === true;
        setIsAdmin(verified);
        if (!verified) {
          setAdminPanelOpen(false);
        }
      }
    } catch {
      setIsAdmin(false);
      setAdminPanelOpen(false);
    }
  }, []);

  useEffect(() => {
    trackEvent('page_view', { metadata: { title: 'Velora Studio by Arnob' } });
    void syncSessionAndAdmin();

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void syncSessionAndAdmin();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [syncSessionAndAdmin]);

  const scrollToOrder = useCallback(() => {
    const el = document.getElementById('order');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectPackage = useCallback(
    (id: PackageId) => {
      setSelectedPackageId(id);
      scrollToOrder();
    },
    [scrollToOrder],
  );

  return (
    <div className="min-h-screen bg-[#09090d] text-zinc-100">
      <Navbar
        userEmail={userEmail}
        isAdmin={isAdmin}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenAdmin={() => {
          if (isAdmin) setAdminPanelOpen(true);
        }}
        onOrderClick={scrollToOrder}
      />

      <main>
        <Hero onOrderClick={scrollToOrder} />
        <Services />
        <Packages
          selectedPackageId={selectedPackageId}
          onSelectPackage={handleSelectPackage}
        />
        <Process />
        <RecentWork />
        <Faq />
        <PaymentOrderSection
          selectedPackageId={selectedPackageId}
          onPackageChange={setSelectedPackageId}
        />
      </main>

      <Footer />

      <AuthModal
        open={authModalOpen}
        userEmail={userEmail}
        isAdmin={isAdmin}
        onClose={() => setAuthModalOpen(false)}
        onAuthUpdated={() => void syncSessionAndAdmin()}
        onOpenAdmin={() => {
          if (isAdmin) setAdminPanelOpen(true);
        }}
      />

      {isAdmin && (
        <AdminPanel open={adminPanelOpen} onClose={() => setAdminPanelOpen(false)} />
      )}
    </div>
  );
}
