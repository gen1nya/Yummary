import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { recipesApi, type Recipe } from '../api/recipes';
import { categoriesApi, type Category } from '../api/categories';
import { RecipeBook, BookHeader, AddRecipeFab } from '../components/book';
import { RecipeCard } from '../components/recipe';
import { Icon } from '../utils/iconMap';
import './CategoryPage.css';

export function CategoryPage() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const lang = i18n.language as 'ru' | 'en';

  const isAllCategory = id === 'all';

  const [category, setCategory] = useState<Category | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const handleLogout = async () => {
    await logout();
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch category info (if not "all")
      if (!isAllCategory && id) {
        const categoryRes = await categoriesApi.getById(id);
        if (categoryRes.success && categoryRes.data) {
          setCategory(categoryRes.data);
        }
      }

      // Fetch recipes
      const recipesRes = await recipesApi.getMyRecipes({
        categoryId: isAllCategory ? undefined : id,
        page,
        limit: 6,
      });

      if (recipesRes.success && recipesRes.data) {
        setRecipes(recipesRes.data.recipes);
        setTotalPages(recipesRes.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, page]);

  const handleBack = () => {
    navigate('/');
  };

  const handleRecipeClick = (recipe: Recipe) => {
    navigate(`/recipe/${recipe._id}/edit`);
  };

  const handleAddRecipe = () => {
    navigate('/recipe/new');
  };

  const getCategoryTitle = () => {
    if (isAllCategory) {
      return t('categories.all');
    }
    if (category) {
      return category.name[lang] || category.name.en;
    }
    return '';
  };

  const getCategoryIcon = () => {
    if (isAllCategory) {
      return <Icon name="GiBookCover" />;
    }
    if (category) {
      return <Icon name={category.icon} />;
    }
    return null;
  };

  return (
    <div className="category-page">
      <header className="category-header">
        <button className="back-button" onClick={handleBack}>
          <span className="back-arrow">←</span>
          <span className="back-text">{t('book.backToContents')}</span>
        </button>
        <div className="header-right">
          <span className="user-name">{user?.nickname}</span>
          <button onClick={handleLogout} className="logout-button">
            {t('auth.logout')}
          </button>
        </div>
      </header>

      <main className="category-main">
        <RecipeBook>
          <BookHeader
            title={getCategoryTitle()}
            icon={getCategoryIcon()}
          />

          {isLoading ? (
            <div className="loading-state">
              <span className="loading-emoji">📖</span>
              <p>{t('common.loading')}</p>
            </div>
          ) : recipes.length === 0 ? (
            <div className="empty-category">
              <span className="empty-icon">📖</span>
              <p className="empty-text">{t('book.emptyCategory')}</p>
              <p className="empty-hint">{t('book.startCollection')}</p>
              <button className="add-recipe-btn large" onClick={handleAddRecipe}>
                <span>+</span> {t('recipes.addRecipe')}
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
                    className="pagination-btn"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ←
                  </button>
                  <span className="pagination-info">
                    {page} / {totalPages}
                  </span>
                  <button
                    className="pagination-btn"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    →
                  </button>
                </div>
              )}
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
