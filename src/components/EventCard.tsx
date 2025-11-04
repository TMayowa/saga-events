/* eslint-disable @next/next/no-img-element */
'use client';
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Bookmark, Heart, DollarSign } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface EventCardProps {
  event: any;
  onSave?: (event: any) => void;
  onRSVP?: (event: any) => void;
  isSaved?: boolean;
  isRSVPed?: boolean;
  className?: string;
}

export default function EventCard({ 
  event, 
  onSave, 
  onRSVP, 
  isSaved = false,
  isRSVPed = false,
  className 
}: EventCardProps) {
  const [imgSrc, setImgSrc] = React.useState<string>(() => {
    return typeof event.imageUrls === 'string' 
      ? event.imageUrls.split(',')[0] 
      : event.imageUrls?.[0] || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800';
  });
  
  const handleImageError = () => {
    // Fallback to a reliable generic event image
    setImgSrc('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800');
  };

  const startDate = new Date(event.startTs);
  const attendeeCount = event.attendeeCount || 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn("group", className)}
    >
      <Card className="overflow-hidden hover:shadow-lg hover:border-white/20 transition-all duration-300">
        {/* Image */}
        <Link href={`/event/${event.id}`}>
          <div className="relative h-48 w-full overflow-hidden bg-white/5">
            <img 
              src={imgSrc} 
              alt={event.title} 
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={handleImageError}
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            
            {/* Category badge */}
            <div className="absolute top-3 left-3">
              <Badge variant="secondary" className="backdrop-blur-md bg-black/40">
                {event.category}
              </Badge>
            </div>

            {/* Price badge */}
            <div className="absolute top-3 right-3">
              {event.isFree ? (
                <Badge variant="success">Free</Badge>
              ) : (
                <Badge variant="default" className="backdrop-blur-md bg-black/40">
                  {event.priceNok} NOK
                </Badge>
              )}
            </div>
          </div>
        </Link>

        <CardContent className="p-4 space-y-3">
          {/* Title */}
          <Link href={`/event/${event.id}`}>
            <h3 className="font-semibold text-lg leading-tight line-clamp-2 hover:text-blue-400 transition-colors">
              {event.title}
            </h3>
          </Link>

          {/* Meta information */}
          <div className="space-y-2 text-sm text-white/70">
            {/* Date & Time */}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">
                {format(startDate, 'MMM d, yyyy • h:mm a')}
              </span>
            </div>

            {/* Venue */}
            {event.venue?.name && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{event.venue.name}</span>
              </div>
            )}

            {/* Attendees */}
            {attendeeCount > 0 && (
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 flex-shrink-0" />
                <span>{attendeeCount} attending</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      onSave?.(event);
                    }}
                    className={cn(
                      "flex-1",
                      isSaved && "bg-white/10 border-blue-500"
                    )}
                  >
                    <Bookmark className={cn("h-4 w-4", isSaved && "fill-current")} />
                    <span className="ml-2">{isSaved ? 'Saved' : 'Save'}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isSaved ? 'Remove from saved' : 'Save for later'}</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      onRSVP?.(event);
                    }}
                    className={cn(
                      "flex-1",
                      isRSVPed && "bg-green-600 hover:bg-green-700"
                    )}
                  >
                    <Heart className={cn("h-4 w-4", isRSVPed && "fill-current")} />
                    <span className="ml-2">{isRSVPed ? 'Going' : 'RSVP'}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isRSVPed ? "You're going" : 'RSVP to this event'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
