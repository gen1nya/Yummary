import { useTranslation } from 'react-i18next';
import type { Recipe } from '../../api/recipes';
import type { Category } from '../../api/categories';
import './RecipeCard.css';

interface RecipeCardProps {
  recipe: Recipe;
  onClick?: () => void;
}

export function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'ru' | 'en';

  const getCategoryNames = () => {
    return recipe.categoryIds
      .filter((cat): cat is Category => typeof cat === 'object' && cat !== null)
      .slice(0, 2)
      .map(cat => cat.name[lang] || cat.name.en);
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} ${t('recipes.minutes')}`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) {
      return `${hours} ${t('recipes.hours')}`;
    }
    return `${hours} ${t('recipes.hours')} ${mins} ${t('recipes.minutes')}`;
  };

  const calculateRarity = (): number => {
    const hasTitle = (recipe.title?.trim().length ?? 0) > 0;
    const hasImage = !!recipe.image;
    const hasIngredients = (recipe.ingredients?.length ?? 0) > 0;
    const hasSteps = (recipe.steps?.length ?? 0) > 0;
    const hasTime = !!recipe.cookingTime;
    const hasNutrition = !!recipe.nutrition?.calories;
    const hasComment = (recipe.comment?.trim().length ?? 0) > 0;

    const isFullContent = hasIngredients && hasSteps && hasTime && hasNutrition && hasComment;

    if (isFullContent && hasImage) return 5;
    if (isFullContent && !hasImage) return 4;
    if (hasIngredients && hasSteps) return 3;
    if (hasTitle && hasImage) return 2;
    return 1;
  };

  const rarity = calculateRarity();
  const categories = getCategoryNames();

  return (
    <div className="recipe-card" onClick={onClick} role="button" tabIndex={0}>
      <div className="recipe-card-image-container">
        {recipe.image ? (
          <img
            src={recipe.image}
            alt={recipe.title}
            className="recipe-card-image"
            loading="lazy"
          />
        ) : (
          <div className="recipe-card-placeholder">
            <span className="placeholder-icon">🍳</span>
          </div>
        )}
        <div className="recipe-card-rarity">
          {'⭐'.repeat(rarity)}
        </div>
      </div>

      <div className="recipe-card-content">
        <h3 className="recipe-card-title">{recipe.title}</h3>

        {(recipe.cookingTime || recipe.servings) && (
          <div className="recipe-card-meta">
            {recipe.cookingTime && (
              <span className="meta-item">
                <span className="meta-icon">🕐</span>
                {formatTime(recipe.cookingTime)}
              </span>
            )}
            {recipe.servings && (
              <span className="meta-item">
                <span className="meta-icon">🍽</span>
                {recipe.servings} {t('recipes.servings')}
              </span>
            )}
          </div>
        )}

        <div className="recipe-card-tags">
          {categories.map((name, idx) => (
            <span key={idx} className="tag category-tag">
              {name}
            </span>
          ))}
          {recipe.tags.slice(0, 2).map((tag, idx) => (
            <span key={`tag-${idx}`} className="tag user-tag">
              #{tag}
            </span>
          ))}
        </div>

        {recipe.likesCount > 0 && (
          <div className="recipe-card-likes">
            <span className="likes-icon">♡</span>
            <span className="likes-count">{recipe.likesCount}</span>
          </div>
        )}
      </div>
    </div>
  );
}
