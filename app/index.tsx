import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export default function Index() {
  const router = useRouter();
  
  useEffect(() => {
    try {
      // Small delay to ensure router is ready
      const timer = setTimeout(() => {
        router.replace('/(tabs)');
      }, 100);
      
      return () => clearTimeout(timer);
    } catch (error) {
      console.error('Navigation error:', error);
    }
  }, [router]);
  
  return null;
}