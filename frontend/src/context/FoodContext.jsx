// import { createContext, useEffect, useState } from "react";
// import axios from "axios";

// export const FoodContext = createContext();

// const FoodProvider = ({ children }) => {
//   const url = "http://localhost:4000";

//   const [dishes, setDishes] = useState({
//     normal: { meals: [], salads: [], smoothies: [] },
//     vegan: { meals: [], salads: [], smoothies: [] },
//     jain: { meals: [], salads: [], smoothies: [] },
//   });

//   // ✅ Convert backend array into frontend format
//   const formatFoods = (foods) => {
//     const formatted = {
//       normal: { meals: [], salads: [], smoothies: [] },
//       vegan: { meals: [], salads: [], smoothies: [] },
//       jain: { meals: [], salads: [], smoothies: [] },
//     };

//     foods.forEach((item) => {
//       const section = item.section;
//       const category = item.category;

//       if (formatted[section] && formatted[section][category]) {
//         formatted[section][category].push({
//           id: item.id,
//           name: item.name,
//           img: `http://localhost:4000/images/${item.img}`,
//           price: item.price,
//           nutrition: item.nutrition,
//           ingredients: item.ingredients,
//         });
//       }
//     });

//     return formatted;
//   };

//   // ✅ Fetch food from backend
//   const fetchFoods = async () => {
//     try {
//       const res = await axios.get(`${url}/api/food/list`);
//       if (res.data.success) {
//         const formatted = formatFoods(res.data.data);
//         setDishes(formatted);
//       }
//     } catch (err) {
//       console.log("Food Fetch Error:", err);
//     }
//   };

//   useEffect(() => {
//     fetchFoods();
//   }, []);

//   return (
//     <FoodContext.Provider value={{ dishes, fetchFoods }}>
//       {children}
//     </FoodContext.Provider>
//   );
// };

// export default FoodProvider;

import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const FoodContext = createContext();

const FoodProvider = ({ children }) => {
  // ✅ USE ENV VARIABLE OR FALLBACK TO LOCALHOST FOR LOCAL DEVELOPMENT
  const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

  const [dishes, setDishes] = useState({
    normal: { meals: [], salads: [], smoothies: [] },
    vegan: { meals: [], salads: [], smoothies: [] },
    jain: { meals: [], salads: [], smoothies: [] },
  });

  // ✅ FORMAT FOOD
  const formatFoods = (foods) => {
    const formatted = {
      normal: { meals: [], salads: [], smoothies: [] },
      vegan: { meals: [], salads: [], smoothies: [] },
      jain: { meals: [], salads: [], smoothies: [] },
    };

    foods.forEach((item) => {
      // Prisma enums are lowercase, but handle both cases
      const section = (item.section || '').toLowerCase();
      const category = (item.category || '').toLowerCase();

      if (formatted[section] && formatted[section][category]) {
        formatted[section][category].push({
          id: item.id, // Prisma uses 'id' (UUID), not '_id'
          name: item.name,
          img: item.img?.startsWith('http') ? item.img : `${url}/images/${item.img}`, // Handle both local and cloudinary URLs
          price: item.price,
          nutrition: item.nutrition || {},
          ingredients: item.ingredients || [],
        });
      }
    });

    return formatted;
  };

  // ✅ FETCH FROM BACKEND
  const fetchFoods = async () => {
    try {
      const res = await axios.get(`${url}/api/food/list`);
      if (res.data.success) {
        const formatted = formatFoods(res.data.data);
        setDishes(formatted);
      }
    } catch (err) {
      console.log("Food Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchFoods();
  }, []);

  return (
    <FoodContext.Provider value={{ dishes, fetchFoods }}>
      {children}
    </FoodContext.Provider>
  );
};

export default FoodProvider;
