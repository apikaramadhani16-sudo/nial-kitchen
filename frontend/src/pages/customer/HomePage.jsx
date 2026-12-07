import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { HeroSection } from '../../components/customer/HeroSection';
import { AboutSection } from '../../components/customer/AboutSection';
import { ToppingsSection } from '../../components/customer/ToppingsSection';
import { ProductOrderSection } from '../../components/customer/ProductOrderSection';
import { HowToOrderSection } from '../../components/customer/HowToOrderSection';

export const HomePage = () => {
  const [product, setProduct] = useState(null);
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, topRes] = await Promise.all([
          api.get('/products'),
          api.get('/toppings'),
        ]);

        if (prodRes.data.success && prodRes.data.data.length > 0) {
          setProduct(prodRes.data.data[0]);
        }
        if (topRes.data.success) {
          setToppings(topRes.data.data);
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      <HeroSection
        product={product}
        onOrderClick={() => scrollToSection('pesan')}
        onLearnClick={() => scrollToSection('tentang')}
      />
      <AboutSection />
      <ToppingsSection />
      <ProductOrderSection product={product} toppings={toppings} />
      <HowToOrderSection />
    </div>
  );
};
