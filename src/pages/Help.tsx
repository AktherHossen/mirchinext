import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

const Help = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      question: 'How do I place an order?',
      answer: 'Simply browse our products, add items to your cart, and proceed to checkout. You\'ll need to create an account or sign in, provide your shipping address, and complete the payment.',
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, Mastercard, Amex), PayPal, Google Pay, Apple Pay, and Sofort.',
    },
    {
      question: 'How long does delivery take?',
      answer: 'Standard delivery takes 3-4 business days. We also offer express delivery (1 day) for an additional fee. Free shipping is available on orders above €39.',
    },
    {
      question: 'Can I modify or cancel my order?',
      answer: 'You can modify or cancel your order within 1 hour of placing it by contacting our customer service. After that, orders are processed and cannot be changed.',
    },
    {
      question: 'What is your return policy?',
      answer: 'You can return most products within 14 days of delivery for a full refund, provided items are unused and in original packaging. Perishable items may have different policies.',
    },
    {
      question: 'How do I track my order?',
      answer: 'Once your order ships, you\'ll receive a tracking number via email. You can use this number to track your package on our website or the carrier\'s website.',
    },
    {
      question: 'Do you offer discounts or promotions?',
      answer: 'Yes! We regularly offer flash deals, seasonal promotions, and discounts. Subscribe to our newsletter to stay updated on the latest offers.',
    },
    {
      question: 'How do I contact customer service?',
      answer: 'You can reach us via email at support@mirchicart.de, phone at +49 30 12345678, or use our contact form. We typically respond within 24 hours.',
    },
  ];

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-8 max-w-4xl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span>/</span>
              <span className="text-foreground">Help Center</span>
            </div>

            {/* Page Header */}
            <div className="mb-12 text-center">
              <h1 className="text-4xl font-bold mb-4">Help Center</h1>
              <p className="text-xl text-muted-foreground mb-6">
                Find answers to common questions or get in touch with our support team
              </p>
              
              {/* Search */}
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search for help..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid md:grid-cols-2 gap-4 mb-12">
              <Link to="/shipping" className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all">
                <h3 className="font-semibold mb-2">Shipping Information</h3>
                <p className="text-sm text-muted-foreground">Learn about delivery options and times</p>
              </Link>
              <Link to="/returns" className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all">
                <h3 className="font-semibold mb-2">Returns & Refunds</h3>
                <p className="text-sm text-muted-foreground">How to return products and get refunds</p>
              </Link>
              <Link to="/track" className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all">
                <h3 className="font-semibold mb-2">Track Your Order</h3>
                <p className="text-sm text-muted-foreground">Check the status of your shipment</p>
              </Link>
              <Link to="/contact" className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all">
                <h3 className="font-semibold mb-2">Contact Support</h3>
                <p className="text-sm text-muted-foreground">Get in touch with our team</p>
              </Link>
            </div>

            {/* FAQ Section */}
            <div>
              <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
              <Accordion type="single" collapsible className="w-full">
                {filteredFaqs.length > 0 ? (
                  filteredFaqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger>{faq.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    No results found. Try a different search term.
                  </p>
                )}
              </Accordion>
            </div>

            {/* Contact Section */}
            <div className="mt-12 bg-muted rounded-lg p-6 text-center">
              <h2 className="text-2xl font-bold mb-4">Still need help?</h2>
              <p className="text-muted-foreground mb-6">
                Our customer service team is here to assist you
              </p>
              <Link to="/contact">
                <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                  Contact Support
                </button>
              </Link>
            </div>
          </div>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default Help;
























