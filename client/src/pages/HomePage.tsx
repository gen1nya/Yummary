import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { recipesApi, type Recipe, type RecipeFilters } from '../api/recipes';
import { categoriesApi, type Category } from '../api/categories';
import { RecipeCard } from '../components/recipe';
import { Icon } from '../utils/iconMap';
import './HomePage.css';

export function HomePage() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const lang = i18n.language as 'ru' | 'en';

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const handleLogout = async () => {
    await logout();
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.getAll();
      if (response.success && response.data) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchRecipes = async (filters: RecipeFilters = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await recipesApi.getMyRecipes({
        ...filters,
        categoryId: selectedCategory || undefined,
        search: searchQuery || undefined,
        page,
        limit: 12,
      });
      if (response.success && response.data) {
        setRecipes(response.data.recipes);
        setTotalPages(response.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
      setError(t('recipes.error'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [selectedCategory, searchQuery, page]);

  const handleCategoryClick = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setPage(1);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const handleRecipeClick = (recipe: Recipe) => {
    navigate(`/recipe/${recipe._id}/edit`);
  };

  const handleAddRecipe = () => {
    navigate('/recipe/new');
  };

  return (
    <div className="home-page">
      <header className="home-header">
        <h1 className="home-logo">Yummary</h1>
        <div className="home-user">
          <span>{user?.nickname}</span>
          <button onClick={handleLogout} className="logout-button">
            {t('auth.logout')}
          </button>
        </div>
      </header>

      <main className="home-main">
        <aside className="home-sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">{t('categories.title')}</h3>
            <div className="category-list">
              <button
                className={`category-item ${selectedCategory === null ? 'active' : ''}`}
                onClick={() => handleCategoryClick(null)}
              >
                <Icon name="GiBookCover" className="category-icon" />
                <span className="category-name">{t('categories.all')}</span>
              </button>
              {categories.map((category) => (
                <button
                  key={category._id}
                  className={`category-item ${selectedCategory === category._id ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(category._id)}
                >
                  <Icon name={category.icon} className="category-icon" />
                  <span className="category-name">
                    {category.name[lang] || category.name.en}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div className="home-content">
          <div className="content-header">
            <h2 className="content-title">{t('recipes.myRecipes')}</h2>
            <div className="content-actions">
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  className="search-input"
                  placeholder={t('recipes.searchPlaceholder')}
                  value={searchQuery}
                  onChange={handleSearch}
                />
              </div>
              <button className="add-recipe-button" onClick={handleAddRecipe}>
                <span className="add-icon">+</span>
                {t('recipes.newPage')}
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <span className="loading-emoji">🍳</span>
              <p>{t('recipes.loading')}</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <span className="error-emoji">😅</span>
              <p>{error}</p>
              <button className="retry-button" onClick={() => fetchRecipes()}>
                {t('recipes.retry')}
              </button>
            </div>
          ) : recipes.length === 0 ? (
            <div className="empty-state">
              <span className="empty-emoji">📖</span>
              <h3>{t('recipes.noRecipes')}</h3>
              <p>{t('recipes.noRecipesHint')}</p>
              <button className="add-recipe-button large" onClick={handleAddRecipe}>
                <span className="add-icon">+</span>
                {t('recipes.addRecipe')}
              </button>
            </div>
          ) : (
            <>
              <div className="recipes-grid">
                {recipes.map((recipe) => (
                  <RecipeCard
                    key={recipe._id}
                    recipe={recipe}
                    onClick={() => handleRecipeClick(recipe)}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ←
                  </button>
                  <span className="pagination-info">
                    {page} / {totalPages}
                  </span>
                  <button
                    className="pagination-button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
