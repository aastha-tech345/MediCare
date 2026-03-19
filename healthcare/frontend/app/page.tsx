'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { submitContactForm } from '@/lib/api';
import { toast } from 'sonner';

export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const checkUser = () => {
      const accessToken = localStorage.getItem('accessToken');
      if (accessToken) {
        router.push('/dashboard');
      } else {
        setLoading(false);
        setTimeout(() => setIsVisible(true), 100);
      }
    };
    checkUser();

    // Parallax scroll effect
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [router]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    
    try {
      const result = await submitContactForm(
        contactForm.name,
        contactForm.email,
        contactForm.message
      );

      if (result.success) {
        setFormSubmitted(true);
        setTimeout(() => {
          setFormSubmitted(false);
          setContactForm({ name: '', email: '', message: '' });
        }, 5000);
      } else {
        setFormError(result.message || 'Failed to send message. Please try again.');
        toast.error(result.message || 'Failed to send message');
      }
    } catch (error) {
      setFormError('Failed to send message. Please try again.');
      toast.error('Failed to send message. Please try again.');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm fixed w-full top-0 z-50 backdrop-blur-sm bg-white/90">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-900 flex items-center gap-2">
            <span className="text-3xl">🏥</span>
            MediCare
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex gap-6 items-center">
            <button onClick={() => scrollToSection('home')} className="text-gray-700 hover:text-blue-900 transition font-medium">
              Home
            </button>
            <button onClick={() => scrollToSection('services')} className="text-gray-700 hover:text-blue-900 transition font-medium">
              Services
            </button>
            <button onClick={() => scrollToSection('about')} className="text-gray-700 hover:text-blue-900 transition font-medium">
              About
            </button>
            <button onClick={() => scrollToSection('contact')} className="text-gray-700 hover:text-blue-900 transition font-medium">
              Contact
            </button>
            <Link href="/login" className="px-6 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition font-semibold">
              Sign In
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-blue-900 text-3xl"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </nav>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 animate-fadeInDown">
            <div className="container mx-auto px-6 py-4 flex flex-col gap-4">
              <button 
                onClick={() => { scrollToSection('home'); setMobileMenuOpen(false); }} 
                className="text-gray-700 hover:text-blue-900 transition font-medium text-left py-2"
              >
                Home
              </button>
              <button 
                onClick={() => { scrollToSection('services'); setMobileMenuOpen(false); }} 
                className="text-gray-700 hover:text-blue-900 transition font-medium text-left py-2"
              >
                Services
              </button>
              <button 
                onClick={() => { scrollToSection('about'); setMobileMenuOpen(false); }} 
                className="text-gray-700 hover:text-blue-900 transition font-medium text-left py-2"
              >
                About
              </button>
              <button 
                onClick={() => { scrollToSection('contact'); setMobileMenuOpen(false); }} 
                className="text-gray-700 hover:text-blue-900 transition font-medium text-left py-2"
              >
                Contact
              </button>
              <Link 
                href="/login" 
                className="px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition font-semibold text-center"
              >
                Sign In
              </Link>
            </div>
          </div>
        )}
      </header>

      <div className="pt-16"></div>

      {/* Hero Section */}
      <section id="home" className="container mx-auto px-6 py-20 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 -z-10">
          <div 
            className="absolute top-20 left-10 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"
            style={{ transform: `translateY(${scrollY * 0.1}px)` }}
          ></div>
          <div 
            className="absolute top-40 right-10 w-72 h-72 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"
            style={{ transform: `translateY(${scrollY * 0.15}px)` }}
          ></div>
          <div 
            className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"
            style={{ transform: `translateY(${scrollY * 0.2}px)` }}
          ></div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
            <div className="inline-block px-4 py-2 bg-blue-100 text-blue-900 rounded-full text-sm font-semibold mb-4 animate-pulse">
              🎉 Welcome to the Future of Healthcare
            </div>
            <h1 className="text-6xl font-bold text-blue-900 mb-6 leading-tight">
              Take Control of Your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 animate-gradient">
                Health
              </span>
            </h1>
            <p className="text-gray-600 mb-8 text-lg leading-relaxed">
              Access quality healthcare from the comfort of your home. Connect with certified doctors, 
              manage appointments, and track your health journey all in one secure platform.
            </p>
            <div className="flex gap-4 flex-wrap">
              <Link 
                href="/login" 
                className="inline-block px-8 py-4 bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-lg hover:from-blue-800 hover:to-blue-600 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-2xl font-semibold"
              >
                Get Started →
              </Link>
              <button 
                onClick={() => scrollToSection('services')}
                className="inline-block px-8 py-4 bg-white text-blue-900 border-2 border-blue-900 rounded-lg hover:bg-blue-50 hover:scale-105 transition-all duration-300 font-semibold"
              >
                Learn More
              </button>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mt-12">
              {[
                { value: '10K+', label: 'Happy Patients' },
                { value: '500+', label: 'Expert Doctors' },
                { value: '98%', label: 'Satisfaction' }
              ].map((stat, idx) => (
                <div key={idx} className="text-center">
                  <div className="text-3xl font-bold text-blue-900">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
          
          <div className={`transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
            <div className="relative">
              {/* Floating cards */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-8 shadow-2xl hover:shadow-3xl transition-shadow duration-300">
                <div className="bg-white rounded-xl p-8 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full -mr-16 -mt-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-100 rounded-full -ml-12 -mb-12"></div>
                  
                  <div className="relative z-10">
                    <div className="text-7xl mb-4 animate-bounce">🏥</div>
                    <h3 className="text-2xl font-bold text-blue-900 mb-3">Healthcare Made Easy</h3>
                    <p className="text-gray-600 mb-6">Book appointments, manage prescriptions, and track your health all in one place</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg hover:scale-105 transition-transform duration-300">
                        <div className="text-2xl mb-2">📅</div>
                        <div className="text-sm font-semibold text-blue-900">Easy Booking</div>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg hover:scale-105 transition-transform duration-300">
                        <div className="text-2xl mb-2">💊</div>
                        <div className="text-sm font-semibold text-purple-900">Prescriptions</div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg hover:scale-105 transition-transform duration-300">
                        <div className="text-2xl mb-2">📊</div>
                        <div className="text-sm font-semibold text-green-900">Health Tracking</div>
                      </div>
                      <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg hover:scale-105 transition-transform duration-300">
                        <div className="text-2xl mb-2">🔒</div>
                        <div className="text-sm font-semibold text-pink-900">Secure Data</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating badge */}
              <div className="absolute -top-4 -right-4 bg-gradient-to-r from-green-400 to-green-500 text-white px-6 py-3 rounded-full shadow-lg animate-bounce">
                <div className="text-sm font-bold">✓ HIPAA Compliant</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-blue-900 mb-6">
                We Are Fully Available To Support You
              </h2>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">Qualified Doctors</span>
                </li>
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">Easy Appointment Booking</span>
                </li>
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">24/7 Medical Services</span>
                </li>
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">Secure Health Records</span>
                </li>
              </ul>
              <button 
                onClick={() => scrollToSection('about')}
                className="inline-block px-8 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Learn More
              </button>
            </div>
            <div className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <div className="text-center">
                <div className="text-8xl mb-6">👨‍⚕️</div>
                <h3 className="text-2xl font-bold text-blue-900 mb-4">Professional Medical Team</h3>
                <p className="text-gray-600 mb-6">Our team of experienced healthcare professionals is dedicated to providing you with the best care possible.</p>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 bg-blue-50 rounded-lg hover:scale-105 transition-transform duration-300">
                    <div className="text-2xl font-bold text-blue-900">98%</div>
                    <div className="text-sm text-gray-600">Satisfaction</div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg hover:scale-105 transition-transform duration-300">
                    <div className="text-2xl font-bold text-blue-900">15+</div>
                    <div className="text-sm text-gray-600">Years</div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg hover:scale-105 transition-transform duration-300">
                    <div className="text-2xl font-bold text-blue-900">5K+</div>
                    <div className="text-sm text-gray-600">Reviews</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-blue-900 mb-4">
              Expert Medical Services at Your Doorstep
            </h2>
            <p className="text-gray-600">Comprehensive healthcare solutions tailored to your needs</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: '🩺', title: 'General Consultation', desc: 'Expert medical advice from certified doctors', color: 'from-blue-50 to-blue-100' },
              { icon: '💊', title: 'Prescription Management', desc: 'Digital prescriptions and medication tracking', color: 'from-purple-50 to-purple-100' },
              { icon: '🏥', title: 'Emergency Care', desc: '24/7 emergency medical support', color: 'from-red-50 to-red-100' },
              { icon: '🔬', title: 'Lab Tests', desc: 'Home sample collection and reports', color: 'from-green-50 to-green-100' },
              { icon: '💉', title: 'Vaccination', desc: 'Complete immunization services', color: 'from-yellow-50 to-yellow-100' },
              { icon: '❤️', title: 'Health Monitoring', desc: 'Track vitals and health metrics', color: 'from-pink-50 to-pink-100' }
            ].map((service, idx) => (
              <div 
                key={idx} 
                className={`bg-gradient-to-br ${service.color} p-6 rounded-lg shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 group`}
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">{service.icon}</div>
                <h3 className="text-xl font-bold text-blue-900 mb-2">{service.title}</h3>
                <p className="text-gray-600 mb-4">{service.desc}</p>
                <button className="text-blue-900 font-semibold hover:translate-x-2 transition-transform duration-300 inline-flex items-center">
                  Learn More →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-blue-900 to-blue-800 text-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Why Choose MediCare?</h2>
            <p className="text-blue-200">Experience healthcare like never before</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: '🔒', title: 'Secure & Private', desc: 'HIPAA compliant data protection' },
              { icon: '⚡', title: 'Fast & Easy', desc: 'Book appointments in seconds' },
              { icon: '💰', title: 'Affordable', desc: 'Transparent pricing, no hidden fees' },
              { icon: '🌟', title: 'Quality Care', desc: 'Top-rated healthcare professionals' }
            ].map((feature, idx) => (
              <div 
                key={idx}
                className="text-center p-6 bg-white/10 backdrop-blur-sm rounded-lg hover:bg-white/20 transition-all duration-300 hover:scale-105"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-blue-200">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-blue-900 mb-4">How It Works</h2>
            <p className="text-gray-600">Get started in 3 simple steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                step: '1', 
                icon: '📝', 
                title: 'Create Account', 
                desc: 'Sign up in minutes with your basic information',
                color: 'bg-blue-100'
              },
              { 
                step: '2', 
                icon: '🔍', 
                title: 'Find Doctor', 
                desc: 'Browse specialists and book appointments',
                color: 'bg-purple-100'
              },
              { 
                step: '3', 
                icon: '💬', 
                title: 'Get Care', 
                desc: 'Consult with doctors and receive treatment',
                color: 'bg-green-100'
              }
            ].map((step, idx) => (
              <div key={idx} className="relative">
                {idx < 2 && (
                  <div className="hidden md:block absolute top-1/4 left-full w-full h-1 bg-gradient-to-r from-blue-200 to-transparent -z-10"></div>
                )}
                <div className="bg-white p-8 rounded-lg shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 border-gray-100">
                  <div className={`w-16 h-16 ${step.color} rounded-full flex items-center justify-center text-2xl font-bold text-blue-900 mb-4 mx-auto`}>
                    {step.step}
                  </div>
                  <div className="text-5xl text-center mb-4">{step.icon}</div>
                  <h3 className="text-xl font-bold text-blue-900 mb-2 text-center">{step.title}</h3>
                  <p className="text-gray-600 text-center">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-blue-900 mb-4">What Our Patients Say</h2>
            <p className="text-gray-600">Real stories from real people</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Johnson',
                role: 'Patient',
                image: '👩',
                rating: 5,
                text: 'MediCare has transformed how I manage my health. The doctors are professional and the platform is so easy to use!'
              },
              {
                name: 'Michael Chen',
                role: 'Patient',
                image: '👨',
                rating: 5,
                text: 'Booking appointments is a breeze. I love how I can access my medical records anytime, anywhere.'
              },
              {
                name: 'Emily Davis',
                role: 'Patient',
                image: '👩‍🦰',
                rating: 5,
                text: 'The 24/7 support is amazing. I got help when I needed it most. Highly recommend MediCare!'
              }
            ].map((testimonial, idx) => (
              <div 
                key={idx}
                className="bg-white p-6 rounded-lg shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              >
                <div className="flex items-center mb-4">
                  <div className="text-5xl mr-4">{testimonial.image}</div>
                  <div>
                    <h4 className="font-bold text-blue-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-yellow-400 text-xl">⭐</span>
                  ))}
                </div>
                <p className="text-gray-600 italic">"{testimonial.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Take Control of Your Health?</h2>
          <p className="text-xl text-blue-200 mb-8">Join thousands of satisfied patients today</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link 
              href="/register" 
              className="px-8 py-4 bg-white text-blue-900 rounded-lg hover:bg-blue-50 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
            >
              Get Started Free
            </Link>
            <button 
              onClick={() => scrollToSection('contact')}
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg hover:bg-white hover:text-blue-900 hover:scale-105 transition-all duration-300 font-semibold"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-blue-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-600">Got questions? We've got answers</p>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                question: 'How do I book an appointment?',
                answer: 'Simply sign up, browse our list of doctors, select your preferred time slot, and confirm your booking. It takes less than 2 minutes!'
              },
              {
                question: 'Is my health data secure?',
                answer: 'Absolutely! We use bank-level encryption and are fully HIPAA compliant. Your data is stored securely and never shared without your consent.'
              },
              {
                question: 'Can I get prescriptions online?',
                answer: 'Yes! After your consultation, doctors can issue digital prescriptions that you can use at any pharmacy or have delivered to your home.'
              },
              {
                question: 'What if I need emergency care?',
                answer: 'We offer 24/7 emergency support. For life-threatening emergencies, please call 911 immediately.'
              },
              {
                question: 'Do you accept insurance?',
                answer: 'We work with most major insurance providers. You can check your coverage during the registration process.'
              }
            ].map((faq, idx) => (
              <details 
                key={idx}
                className="group bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all duration-300"
              >
                <summary className="flex justify-between items-center cursor-pointer list-none">
                  <span className="font-semibold text-blue-900 text-lg">{faq.question}</span>
                  <span className="text-2xl text-blue-900 group-open:rotate-180 transition-transform duration-300">
                    ▼
                  </span>
                </summary>
                <p className="mt-4 text-gray-600 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-gradient-to-br from-blue-50 to-white py-20">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <div className="bg-white rounded-lg p-8 shadow-xl hover:shadow-2xl transition-shadow duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-6 rounded-lg text-center hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-blue-900 mb-2">500+</div>
                    <div className="text-gray-600">Doctors</div>
                  </div>
                  <div className="bg-blue-50 p-6 rounded-lg text-center hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-blue-900 mb-2">10K+</div>
                    <div className="text-gray-600">Patients</div>
                  </div>
                  <div className="bg-blue-50 p-6 rounded-lg text-center hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-blue-900 mb-2">50+</div>
                    <div className="text-gray-600">Specialties</div>
                  </div>
                  <div className="bg-blue-50 p-6 rounded-lg text-center hover:scale-105 transition-transform duration-300">
                    <div className="text-4xl font-bold text-blue-900 mb-2">24/7</div>
                    <div className="text-gray-600">Support</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-4xl font-bold text-blue-900 mb-6">
                About MediCare
              </h2>
              <p className="text-gray-600 mb-6 text-lg">
                MediCare is your trusted healthcare partner, providing comprehensive medical services with a focus on accessibility and quality. Our platform connects you with certified healthcare professionals and makes managing your health simple and convenient.
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">Certified and experienced doctors</span>
                </li>
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">Easy appointment scheduling</span>
                </li>
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">Digital health records</span>
                </li>
                <li className="flex items-center gap-3 group">
                  <span className="text-blue-900 text-2xl group-hover:scale-125 transition-transform duration-300">✓</span>
                  <span className="text-gray-700">24/7 emergency support</span>
                </li>
              </ul>
              <Link href="/register" className="inline-block px-8 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                Join Us Today
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-blue-900 mb-4 animate-fade-in">
              Get In Touch
            </h2>
            <p className="text-gray-600 text-lg">We're here to help and answer any question you might have</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto items-start">
            <div className="space-y-4">
              <div className="group flex items-start gap-4 p-5 bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-full flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300 shadow-lg flex-shrink-0">
                  📍
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-blue-900 mb-1 text-base">Address</h3>
                  <p className="text-gray-600 text-sm">123 Healthcare Street</p>
                  <p className="text-gray-600 text-sm">Medical District, City 12345</p>
                </div>
              </div>
              
              <div className="group flex items-start gap-4 p-5 bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-full flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300 shadow-lg flex-shrink-0">
                  📞
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-blue-900 mb-1 text-base">Phone</h3>
                  <p className="text-gray-600 text-sm hover:text-blue-900 transition-colors cursor-pointer">+1 (555) 123-4567</p>
                  <p className="text-gray-600 text-sm hover:text-blue-900 transition-colors cursor-pointer">Emergency: +1 (555) 911-0000</p>
                </div>
              </div>
              
              <div className="group flex items-start gap-4 p-5 bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-full flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300 shadow-lg flex-shrink-0">
                  ✉️
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-blue-900 mb-1 text-base">Email</h3>
                  <p className="text-gray-600 text-sm hover:text-blue-900 transition-colors cursor-pointer">support@medicare.com</p>
                  <p className="text-gray-600 text-sm hover:text-blue-900 transition-colors cursor-pointer">info@medicare.com</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-xl border border-gray-100 h-full">
              <form onSubmit={handleContactSubmit} className="space-y-4 h-full flex flex-col">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Name</Label>
                  <Input
                    id="contact-name"
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="your@email.com"
                    required
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea
                    id="contact-message"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="How can we help you?"
                    className="h-32 resize-none"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Button 
                    type="submit"
                    className="w-full bg-blue-900 hover:bg-blue-800"
                    disabled={formSubmitted || formLoading}
                  >
                    {formLoading ? 'Sending...' : formSubmitted ? '✓ Message Sent!' : 'Send Message'}
                  </Button>
                  {formSubmitted && (
                    <p className="text-sm text-green-600 text-center">
                      Thank you! We'll get back to you soon. Check your email for confirmation.
                    </p>
                  )}
                  {formError && (
                    <p className="text-sm text-red-600 text-center">
                      {formError}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">MediCare</h3>
              <p className="text-blue-200 mb-4">Your trusted healthcare partner for a healthier tomorrow</p>
              <div className="flex gap-3">
                <a 
                  href="https://facebook.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center hover:bg-white hover:text-blue-900 transition-all duration-300 hover:scale-110"
                >
                  <span className="text-xl">f</span>
                </a>
                <a 
                  href="https://twitter.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center hover:bg-white hover:text-blue-900 transition-all duration-300 hover:scale-110"
                >
                  <span className="text-xl">𝕏</span>
                </a>
                <a 
                  href="https://instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center hover:bg-white hover:text-blue-900 transition-all duration-300 hover:scale-110"
                >
                  <span className="text-xl">📷</span>
                </a>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center hover:bg-white hover:text-blue-900 transition-all duration-300 hover:scale-110"
                >
                  <span className="text-xl">in</span>
                </a>
                <a 
                  href="https://youtube.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center hover:bg-white hover:text-blue-900 transition-all duration-300 hover:scale-110"
                >
                  <span className="text-xl">▶</span>
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-blue-200">
                <li><button onClick={() => scrollToSection('home')} className="hover:text-white transition">Home</button></li>
                <li><button onClick={() => scrollToSection('services')} className="hover:text-white transition">Services</button></li>
                <li><button onClick={() => scrollToSection('about')} className="hover:text-white transition">About</button></li>
                <li><button onClick={() => scrollToSection('contact')} className="hover:text-white transition">Contact</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Account</h4>
              <ul className="space-y-2 text-blue-200">
                <li><Link href="/login" className="hover:text-white transition">Sign In</Link></li>
                <li><Link href="/register" className="hover:text-white transition">Register</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <p className="text-blue-200">support@medicare.com</p>
              <p className="text-blue-200">+1 (555) 123-4567</p>
            </div>
          </div>
          <div className="border-t border-blue-800 mt-8 pt-8 text-center text-blue-200">
            <p>© 2024 MediCare. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
