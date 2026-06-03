import { useAuth } from "../context/AuthContext";
import { getTokenExpiryTime } from "../lib/jwtUtils";

/**
 * Token bilgilerini ve auth durumunu debug etmek için kullanılan utility
 */
export function useTokenInfo() {
  const { user, token, isTokenValid, getToken } = useAuth();

  const getTokenInfo = () => {
    if (!token) {
      return {
        status: "No Token",
        message: "Kullanıcı giriş yapmamış",
      };
    }

    const isValid = isTokenValid();
    if (!isValid) {
      return {
        status: "Expired Token",
        message: "Token geçerliliğini yitirmiş",
      };
    }

    const expiryInfo = getTokenExpiryTime(token);
    return {
      status: "Valid Token",
      userId: user?.id,
      email: user?.email,
      name: user?.name,
      isAdmin: user?.isAdmin,
      expiresIn: expiryInfo.remaining,
      tokenLength: token.length,
    };
  };

  const printTokenInfo = () => {
    const info = getTokenInfo();
    console.log("=== JWT Token Info ===");
    console.log(info);
    console.log("=== User Info ===");
    console.log(user);
    console.log("=== Token ===");
    console.log(token);
  };

  return {
    getTokenInfo,
    printTokenInfo,
    token,
    user,
    isTokenValid,
  };
}

// Token debug component - development için
export function TokenDebugInfo() {
  const { getTokenInfo, printTokenInfo } = useTokenInfo();
  const info = getTokenInfo();

  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 10,
        right: 10,
        background: "#1a1a1a",
        color: "#00ff00",
        padding: "10px",
        fontSize: "12px",
        fontFamily: "monospace",
        border: "1px solid #00ff00",
        borderRadius: "4px",
        zIndex: 9999,
        maxWidth: "300px",
        maxHeight: "200px",
        overflow: "auto",
      }}
    >
      <div style={{ marginBottom: "5px", fontWeight: "bold" }}>
        {info.status}
      </div>
      {typeof info !== "string" && (
        <>
          {Object.entries(info).map(([key, value]) => (
            <div key={key}>
              {key}: {String(value)}
            </div>
          ))}
        </>
      )}
      <button
        onClick={printTokenInfo}
        style={{
          marginTop: "5px",
          padding: "2px 5px",
          background: "#00ff00",
          color: "#000",
          border: "none",
          cursor: "pointer",
        }}
      >
        Log to Console
      </button>
    </div>
  );
}
