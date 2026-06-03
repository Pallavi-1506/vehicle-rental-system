/*** Utility to map vehicle types to reliable, high-quality Unsplash images.
 * Since source.unsplash.com was discontinued, these direct photo URLs are used to ensure the UI never breaks.
 */

const fallbackImage = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=800';

const typeImages = {
  'Sedan': 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800',
  'SUV': 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&q=80&w=800',
  'Luxury': 'https://images.unsplash.com/photo-1503376762364-6725832a8dd9?auto=format&fit=crop&q=80&w=800',
  'Electric': 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=800',
  'Convertible': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800',
};

// Optional: Specific brands if we want to be more granular
const brandImages = {
  'Tesla': 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=800',
  'BMW': 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800',
  'Mercedes': 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=800',
};

export const getVehicleImage = (brand, type, providedImage = null) => {
  // If the database has a specific image URL saved, use it
  if (providedImage && providedImage.trim() !== '') {
    return providedImage;
  }

  // Priority 1: Check if we have a specific brand match
  if (brand && brandImages[brand]) {
    return brandImages[brand];
  }

  // Priority 2: Use the vehicle type category
  if (type && typeImages[type]) {
    return typeImages[type];
  }

  // Fallback to a stunning generic car image
  return fallbackImage;
};