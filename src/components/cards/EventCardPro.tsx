/* eslint-disable @next/next/no-img-element */
'use client';
import { motion } from 'framer-motion';
import Badge from '@/components/ui/Badge';
import Tip from '@/components/ui/Tooltip';
import { Bookmark, CalendarCheck2 } from 'lucide-react';

export default function EventCardPro({ e, onSave, onRSVP }: any) {
  const imageUrl = typeof e.imageUrls === 'string' ? e.imageUrls.split(',')[0] : e.imageUrls[0];
  
  return (
    <motion.article
      layout
      initial={{ opacity: 0, translateY: 8 }}
      animate={{ opacity: 1, translateY: 0 }}
      className="overflow-hidden rounded-2xl border border-token-border bg-token-surface hover:bg-token-surface-600 transition"
    >
      <div className="relative h-44 w-full overflow-hidden">
        <img src={imageUrl} alt={e.title} className="h-full w-full object-cover" />
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-snug line-clamp-2 flex-1">
            <a href={`/event/${e.id}`} className="hover:text-token-primary transition">
              {e.title}
            </a>
          </h3>
          <div className="flex items-center gap-2">
            <Tip label="Save">
              <button
                onClick={() => onSave?.(e)}
                className="p-2 rounded-xl border border-token-border hover:bg-token-surface transition"
              >
                <Bookmark size={16} />
              </button>
            </Tip>
            <Tip label="RSVP">
              <button
                onClick={() => onRSVP?.(e)}
                className="p-2 rounded-xl border border-token-border hover:bg-token-surface transition"
              >
                <CalendarCheck2 size={16} />
              </button>
            </Tip>
          </div>
        </div>
        <p className="text-xs text-token-muted">
          {e.venue?.name} · {new Date(e.startTs).toLocaleString()}
        </p>
        <div className="flex items-center gap-2">
          <Badge>{e.category}</Badge>
          <Badge className="border-emerald-500/30">{e.isFree ? 'Free' : `${e.priceNok} NOK`}</Badge>
        </div>
      </div>
    </motion.article>
  );
}