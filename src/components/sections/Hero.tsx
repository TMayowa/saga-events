'use client';
import { motion } from 'framer-motion';
import Container from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import Balancer from 'react-wrap-balancer';

export default function Hero() {
  return (
    <div className="relative overflow-hidden border-b border-token-border bg-[radial-gradient(1000px_500px_at_50%_-20%,rgba(37,99,235,.25),transparent)]">
      <Container className="py-20 text-center space-y-6">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold"
        >
          <Balancer>Find events you'll actually go to</Balancer>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-token-muted max-w-2xl mx-auto"
        >
          <Balancer>
            Discover concerts, meetups, and pop-ups on a beautiful live map. Save, RSVP, and share — all in one
            place.
          </Balancer>
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-center gap-3"
        >
          <Button onClick={() => (location.href = '/explore')}>Start exploring</Button>
          <Button variant="secondary" onClick={() => (location.href = '/map')}>
            View the map
          </Button>
        </motion.div>
      </Container>
    </div>
  );
}