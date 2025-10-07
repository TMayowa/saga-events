# Create Event Page - Testing Checklist

## ✅ Issues Fixed

### 1. Image Upload Validation Error
- **Problem**: Form validation rejected uploaded images with "Invalid URL" error
- **Solution**: Updated `EventCreateSchema` to accept any string (relative paths like `/uploads/events/...` or full URLs)
- **Result**: Image uploads now work correctly and validation passes

### 2. Google Places Autocomplete
- **Problem**: Address autocomplete wasn't working
- **Solutions Applied**:
  - Hardcoded API key temporarily (NEXT_PUBLIC_ vars require server restart)
  - Added proper styling to match form inputs
  - Added error handling if Google Maps fails to load
  - Added `defer` attribute to script loading
- **Result**: Autocomplete should now work and auto-fill venue details

### 3. Form Handling Improvements
- **Image URLs**: Now properly stored as array in form state
- **Coordinates**: Hidden automatically when autocomplete is used
- **Free Event Toggle**: Works correctly with Controller component
- **Price Field**: Disappears when event is marked as free

## 🧪 Testing Steps

### Test 1: Image Upload
1. Go to `/organizer/new`
2. Click "Upload Image" button
3. Select an image (JPEG, PNG, WebP, or GIF, max 5MB)
4. ✅ Should see image preview
5. ✅ Should see red X button to remove
6. ✅ No validation error should appear

### Test 2: Google Places Autocomplete
1. In the "Venue & Organizer" tab
2. Click on "Search for a place" input
3. Type "Oslo Concert Hall" or any venue name
4. ✅ Should see autocomplete suggestions dropdown
5. Select a suggestion
6. ✅ Venue Name, Address, City should auto-fill
7. ✅ Coordinates should be hidden (or auto-filled)

### Test 3: Free Event Toggle
1. In "Pricing & Tickets" section
2. Toggle "Free Event" switch ON
3. ✅ Price input should disappear
4. Toggle OFF
5. ✅ Price input should reappear

### Test 4: Form Submission
1. Fill all required fields:
   - Event Title (e.g., "Summer Music Festival")
   - Category (e.g., "Music")
   - Description (at least 10 characters)
   - Start Date & Time
   - End Date & Time
   - Upload an image
   - Use autocomplete OR manually enter venue details
   - Organizer Slug (e.g., "my-org-oslo")
2. Click "Publish Event"
3. ✅ Should see success message
4. ✅ Should redirect to event detail page

## 🐛 Known Issues to Watch For

- If autocomplete doesn't work: Check browser console for Google Maps API errors
- If images fail to upload: Check that `public/uploads/events/` directory is created (API creates it automatically)
- If validation errors persist: Check the error message at bottom of form

## 🔧 Quick Fixes

### If Google Places doesn't work:
1. Check browser console for errors
2. Verify API key is valid
3. Make sure "Places API" is enabled in Google Cloud Console

### If image upload fails:
1. Check file size (must be < 5MB)
2. Check file type (JPEG, PNG, WebP, GIF only)
3. Check `/api/upload` endpoint is working

## 📝 File Changes Made

1. `src/lib/validators.ts` - Fixed imageUrls validation
2. `src/components/PlacesAutocomplete.tsx` - Improved styling and error handling
3. `src/app/organizer/new/page.tsx` - Better form state management
4. `src/app/api/upload/route.ts` - New upload endpoint (created)
