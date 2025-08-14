import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, Moon, Sun, Menu, X, Mail, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/hooks/use-theme";

const categories = [
  { name: "Beranda", path: "/", icon: "🏠" },
  { name: "Politik", path: "/category/Politik", icon: "🏛️" },
  { name: "Ekonomi", path: "/category/Ekonomi", icon: "📈" },
  { name: "Teknologi", path: "/category/Teknologi", icon: "💻" },
  { name: "Olahraga", path: "/category/Olahraga", icon: "⚽" },
  { name: "Hiburan", path: "/category/Hiburan", icon: "🎬" },
  { name: "Dunia", path: "/category/Dunia", icon: "🌍" },
  { name: "Trending", path: "/category/Trending", icon: "🔥" },
];

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [location] = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <header className="bg-white dark:bg-dark-card shadow-lg sticky top-0 z-50 transition-colors duration-300">
      <div className="container mx-auto px-4">
        {/* Top Navigation */}
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-news-blue to-news-red rounded-lg flex items-center justify-center">
              <Newspaper className="text-white text-xl" />
            </div>
            <h1 className="text-2xl font-bold text-news-blue dark:text-blue-400">BeritaNusantara</h1>
          </Link>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8 hidden md:block">
            <div className="relative">
              <Input
                type="text"
                placeholder="Cari berita..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            </div>
          </form>
          
          {/* Controls */}
          <div className="flex items-center space-x-4">
            {/* Dark Mode Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
            
            {/* Newsletter */}
            <Button className="hidden md:flex items-center space-x-2 bg-news-red hover:bg-red-700 text-white">
              <Mail className="w-4 h-4" />
              <span>Newsletter</span>
            </Button>

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile Search */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-4">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Cari berita..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 bg-gray-100 dark:bg-gray-700"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              </div>
            </form>
          </div>
        )}
        
        {/* Category Navigation */}
        <nav className={`border-t border-gray-200 dark:border-gray-700 py-3 ${isMobileMenuOpen ? 'block' : 'hidden md:block'}`}>
          <div className="flex items-center space-x-6 overflow-x-auto scrollbar-hide md:flex-nowrap flex-wrap">
            {categories.map((category) => {
              const isActive = location === category.path;
              return (
                <Link
                  key={category.name}
                  href={category.path}
                  className={`flex items-center space-x-2 px-3 py-2 whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? "text-news-blue border-b-2 border-news-blue font-semibold"
                      : "text-gray-600 dark:text-gray-300 hover:text-news-blue"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span>{category.icon}</span>
                  <span>{category.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
