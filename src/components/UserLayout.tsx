import { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

interface UserLayoutProps {
  children: ReactNode;
}

const UserLayout = ({ children }: UserLayoutProps) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow pt-16 bg-gray-50">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default UserLayout;
