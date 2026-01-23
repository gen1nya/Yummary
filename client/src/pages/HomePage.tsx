import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { categoriesApi, type Category } from '../api/categories';
import { recipesApi } from '../api/recipes';
import { RecipeBook, CategoryCard, CategoryGrid, AddRecipeFab } from '../components/book';
import { Icon } from '../utils/iconMap';
import './HomePage.css';

interface CategoryWithCount extends Category {
  recipeCount: number;
}

export function HomePage() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const lang = i18n.language as 'ru' | 'en';

  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [totalRecipes, setTotalRecipes] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const handleLogout = async () => {
    await logout();
  };

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [categoriesRes, recipesRes] = await Promise.all([
        categoriesApi.getAll(),
        recipesApi.getMyRecipes({ limit: 1 }),
      ]);

      if (categoriesRes.success && categoriesRes.data) {
        const categoriesWithCount: CategoryWithCount[] = categoriesRes.data.map(cat => ({
          ...cat,
          recipeCount: 0,
        }));

        // Fetch recipe counts per category
        const countsPromises = categoriesRes.data.map(cat =>
          recipesApi.getMyRecipes({ categoryId: cat._id, limit: 1 })
        );
        const countsResults = await Promise.all(countsPromises);

        countsResults.forEach((result, index) => {
          if (result.success && result.data) {
            categoriesWithCount[index].recipeCount = result.data.total;
          }
        });

        setCategories(categoriesWithCount);
      }

      if (recipesRes.success && recipesRes.data) {
        setTotalRecipes(recipesRes.data.total);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refetch data when navigating back to this page
  useEffect(() => {
    fetchData();
  }, [location.key, fetchData]);

  const handleCategoryClick = (categoryId: string | null) => {
    if (categoryId) {
      navigate(`/category/${categoryId}`);
    } else {
      navigate('/category/all');
    }
  };

  const handleAddRecipe = () => {
    navigate('/recipe/new');
  };

  const handleSettings = () => {
    navigate('/settings');
  };

  return (
    <div className="home-page">
      <header className="home-header">
        <h1 className="home-logo">Yummary</h1>
        <div className="home-user">
          <span className="user-name">{user?.nickname}</span>
          <button onClick={handleSettings} className="settings-button" aria-label="Settings">
            <Icon name="GiCog" className="settings-icon" />
          </button>
          <button onClick={handleLogout} className="logout-button">
            {t('auth.logout')}
          </button>
        </div>
      </header>

      <main className="home-main">
        {/* Desktop: Title above book */}
        <h2 className="book-title-desktop">{t('book.tableOfContents')}</h2>

        <RecipeBook>
          {/* Mobile: Title inside book */}
          <h2 className="book-title-mobile">{t('book.tableOfContents')}</h2>

          {isLoading ? (
            <div className="loading-state">
              <span className="loading-emoji">📖</span>
              <p>{t('common.loading')}</p>
            </div>
          ) : (
            <>
              {/* Welcome text above categories, aligned left on desktop */}
              <p className="welcome-text">{t('book.welcomeText')}</p>

              <CategoryGrid>
                <CategoryCard
                  icon={<Icon name="GiBookCover" />}
                  name={t('categories.all')}
                  count={totalRecipes}
                  onClick={() => handleCategoryClick(null)}
                />
                {categories.map((category) => (
                  <CategoryCard
                    key={category._id}
                    icon={<Icon name={category.icon} />}
                    name={category.name[lang] || category.name.en}
                    count={category.recipeCount}
                    onClick={() => handleCategoryClick(category._id)}
                  />
                ))}
              </CategoryGrid>
            </>
          )}
        </RecipeBook>
      </main>

      <AddRecipeFab
        onClick={handleAddRecipe}
        label={t('recipes.addRecipe')}
      />
    </div>
  );
}
