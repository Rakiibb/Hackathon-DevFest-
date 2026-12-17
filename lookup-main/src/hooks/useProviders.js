import { useState, useEffect } from "react";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "../firebase";

export function useProviders(serviceId = null) {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchProviders() {
      try {
        let q;
        if (serviceId) {
          // No orderBy with where - sort client-side to avoid composite index
          q = query(
            collection(db, "providers"),
            where("serviceId", "==", serviceId)
          );
        } else {
          q = query(collection(db, "providers"), orderBy("name"));
        }
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setProviders(serviceId ? data.sort((a, b) => a.name.localeCompare(b.name)) : data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchProviders();
  }, [serviceId]);

  return { providers, loading, error };
}
