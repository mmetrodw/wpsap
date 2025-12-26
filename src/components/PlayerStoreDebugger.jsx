import React, { useEffect, useState } from "react";
import { usePlayerStore } from "../store/usePlayerStore";

const PlayerStoreDebugger = () => {
  const [storeState, setStoreState] = useState(usePlayerStore.getState());

  useEffect(() => {
    let prevState = { ...storeState };

    const unsubscribe = usePlayerStore.subscribe((state) => {
      const changes = {};

      for (const key in state) {
        if (state[key] !== prevState[key]) {
          changes[key] = { old: prevState[key], new: state[key] };
        }
      }

      prevState = { ...state };
      setStoreState(state); // оновлюємо для ререндеру
    });

    return () => unsubscribe();
  }, []);

  return (
    <div style={{ padding: "1rem", fontFamily: "monospace", maxHeight: "450px", overflow: "auto" }}>
      <h3>Player Store Debugger</h3>
      <table border="1" cellPadding="4" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th>Key</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(storeState).map(([key, value]) => (
            <tr key={key}>
              <td>{key}</td>
              <td>
                <pre style={{ margin: 0 }}>{JSON.stringify(value, null, 2)}</pre>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PlayerStoreDebugger;
