export const CATEGORIES = ["Music", "Tech", "Art & Culture", "Food & Drink", "Wellness", "Business", "Community"] as const;
export const CITIES = ["Warsaw", "Kraków", "Wrocław", "Gdańsk", "Poznań", "Katowice", "Białystok"] as const;
export const IMAGE_KEYS = ["music", "tech", "art", "food", "wellness", "business", "community", "nightlife"] as const;
export type ImageKey = typeof IMAGE_KEYS[number];

export const EVENT_IMAGES: Record<string, string> = {
  music: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1300&q=85",
  tech: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1300&q=85",
  art: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1300&q=85",
  food: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1300&q=85",
  wellness: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1300&q=85",
  business: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1300&q=85",
  community: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1300&q=85",
  nightlife: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1300&q=85",
};

export const IMAGE_GRADIENTS: Record<string, string> = {
  music: "#602645", tech: "#243d71", art: "#875049", food: "#66523a", wellness: "#427369", business: "#4a5471", community: "#68764e", nightlife: "#632b64",
};
