import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground p-6">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black tracking-tight text-primary">404</h1>
        <p className="text-lg text-muted-foreground font-medium">Oops! Page not found</p>
        <Button asChild className="rounded-xl font-bold">
          <Link to="/">Return to Home</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
