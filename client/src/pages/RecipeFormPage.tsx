import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { recipesApi, type CreateRecipeData, type Ingredient, type CookingStep } from '../api/recipes';
import { categoriesApi, type Category } from '../api/categories';
import { allergensApi, type Allergen } from '../api/allergens';
import { unitsApi, type Unit } from '../api/units';
import { Icon } from '../utils/iconMap';
import './RecipeFormPage.css';

interface IngredientInput extends Omit<Ingredient, '_id'> {
  id: string;
}

interface StepInput extends Omit<CookingStep, '_id'> {
  id: string;
}

export function RecipeFormPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const lang = i18n.language as 'ru' | 'en';
  const isEditing = !!id;

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form data
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [image, setImage] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);
  const [ingredients, setIngredients] = useState<IngredientInput[]>([
    { id: '1', name: '', amount: null, unit: '', order: 0 },
  ]);
  const [steps, setSteps] = useState<StepInput[]>([
    { id: '1', order: 1, text: '' },
  ]);
  const [servings, setServings] = useState<number | ''>('');
  const [cookingTime, setCookingTime] = useState<number | ''>('');
  const [calories, setCalories] = useState<number | ''>('');
  const [protein, setProtein] = useState<number | ''>('');
  const [fat, setFat] = useState<number | ''>('');
  const [carbs, setCarbs] = useState<number | ''>('');
  const [comment, setComment] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  // Reference data
  const [categories, setCategories] = useState<Category[]>([]);
  const [allergens, setAllergens] = useState<Allergen[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesRes, allergensRes, unitsRes] = await Promise.all([
          categoriesApi.getAll(),
          allergensApi.getAll(),
          unitsApi.getAll(),
        ]);
        if (categoriesRes.success && categoriesRes.data) setCategories(categoriesRes.data);
        if (allergensRes.success && allergensRes.data) setAllergens(allergensRes.data);
        if (unitsRes.success && unitsRes.data) setUnits(unitsRes.data);
      } catch (err) {
        console.error('Failed to fetch reference data:', err);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (isEditing && id) {
      const fetchRecipe = async () => {
        setIsLoading(true);
        try {
          const response = await recipesApi.getById(id);
          if (response.success && response.data) {
            const recipe = response.data;
            setTitle(recipe.title);
            setDescription(recipe.description || '');
            setSourceUrl(recipe.sourceUrl || '');
            setImage(recipe.image || '');
            setSelectedCategories(recipe.categoryIds.map(c => typeof c === 'string' ? c : c._id));
            setTags(recipe.tags);
            setSelectedAllergens(recipe.allergenIds);
            setIngredients(
              recipe.ingredients.map((ing, idx) => ({
                id: String(idx + 1),
                name: ing.name,
                amount: ing.amount,
                unit: ing.unit,
                order: ing.order,
              }))
            );
            setSteps(
              recipe.steps.map((step, idx) => ({
                id: String(idx + 1),
                order: step.order,
                text: step.text,
                image: step.image,
              }))
            );
            setServings(recipe.servings || '');
            setCookingTime(recipe.cookingTime || '');
            setCalories(recipe.nutrition?.calories || '');
            setProtein(recipe.nutrition?.protein || '');
            setFat(recipe.nutrition?.fat || '');
            setCarbs(recipe.nutrition?.carbs || '');
            setComment(recipe.comment || '');
            setIsPublic(recipe.isPublic);
          }
        } catch (err) {
          console.error('Failed to fetch recipe:', err);
          setError(t('recipes.error'));
        } finally {
          setIsLoading(false);
        }
      };
      fetchRecipe();
    }
  }, [id, isEditing, t]);

  const handleAddIngredient = () => {
    setIngredients([
      ...ingredients,
      { id: String(Date.now()), name: '', amount: null, unit: '', order: ingredients.length },
    ]);
  };

  const handleRemoveIngredient = (id: string) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter(ing => ing.id !== id));
    }
  };

  const handleIngredientChange = (id: string, field: keyof IngredientInput, value: string | number | null) => {
    setIngredients(
      ingredients.map(ing =>
        ing.id === id ? { ...ing, [field]: value } : ing
      )
    );
  };

  const handleAddStep = () => {
    setSteps([
      ...steps,
      { id: String(Date.now()), order: steps.length + 1, text: '' },
    ]);
  };

  const handleRemoveStep = (id: string) => {
    if (steps.length > 1) {
      const newSteps = steps.filter(step => step.id !== id);
      setSteps(newSteps.map((step, idx) => ({ ...step, order: idx + 1 })));
    }
  };

  const handleStepChange = (id: string, text: string) => {
    setSteps(steps.map(step => (step.id === id ? { ...step, text } : step)));
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag) && tags.length < 10) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleCategoryToggle = (categoryId: string) => {
    if (selectedCategories.includes(categoryId)) {
      setSelectedCategories(selectedCategories.filter(id => id !== categoryId));
    } else if (selectedCategories.length < 5) {
      setSelectedCategories([...selectedCategories, categoryId]);
    }
  };

  const handleAllergenToggle = (allergenId: string) => {
    if (selectedAllergens.includes(allergenId)) {
      setSelectedAllergens(selectedAllergens.filter(id => id !== allergenId));
    } else {
      setSelectedAllergens([...selectedAllergens, allergenId]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t('validation.required'));
      return;
    }

    setIsSaving(true);
    setError(null);

    const recipeData: CreateRecipeData = {
      title: title.trim(),
      description: description.trim() || undefined,
      sourceUrl: sourceUrl.trim() || undefined,
      image: image.trim() || undefined,
      categoryIds: selectedCategories,
      tags,
      allergenIds: selectedAllergens,
      ingredients: ingredients
        .filter(ing => ing.name.trim())
        .map((ing, idx) => ({
          name: ing.name.trim(),
          amount: ing.amount,
          unit: ing.unit,
          order: idx,
        })),
      steps: steps
        .filter(step => step.text.trim())
        .map((step, idx) => ({
          order: idx + 1,
          text: step.text.trim(),
          image: step.image,
        })),
      servings: servings ? Number(servings) : undefined,
      cookingTime: cookingTime ? Number(cookingTime) : undefined,
      nutrition:
        calories || protein || fat || carbs
          ? {
              calories: calories ? Number(calories) : undefined,
              protein: protein ? Number(protein) : undefined,
              fat: fat ? Number(fat) : undefined,
              carbs: carbs ? Number(carbs) : undefined,
            }
          : undefined,
      comment: comment.trim() || undefined,
      isPublic,
    };

    try {
      if (isEditing && id) {
        await recipesApi.update(id, recipeData);
      } else {
        await recipesApi.create(recipeData);
      }
      navigate('/');
    } catch (err) {
      console.error('Failed to save recipe:', err);
      setError(t('errors.INTERNAL_ERROR'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="recipe-form-page">
        <div className="loading-state">
          <span className="loading-emoji">🍳</span>
          <p>{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="recipe-form-page">
      <header className="form-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← {t('common.back')}
        </button>
        <h1 className="form-title">
          {isEditing ? t('common.edit') : t('recipes.newPage')}
        </h1>
      </header>

      <form className="recipe-form" onSubmit={handleSubmit}>
        {error && (
          <div className="form-error">
            <span>😅</span> {error}
          </div>
        )}

        {/* Title */}
        <div className="form-group">
          <label className="form-label">
            {t('recipes.title')} *
          </label>
          <input
            type="text"
            className="form-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder={t('recipes.title')}
            required
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label">{t('recipes.description')}</label>
          <textarea
            className="form-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder={t('recipes.description')}
            rows={2}
          />
        </div>

        {/* Source URL */}
        <div className="form-group">
          <label className="form-label">{t('recipes.source')}</label>
          <input
            type="url"
            className="form-input"
            value={sourceUrl}
            onChange={e => setSourceUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>

        {/* Image URL */}
        <div className="form-group">
          <label className="form-label">{t('recipes.image')}</label>
          <input
            type="url"
            className="form-input"
            value={image}
            onChange={e => setImage(e.target.value)}
            placeholder={t('recipes.imageUrl')}
          />
          {image && (
            <div className="image-preview">
              <img src={image} alt="Preview" />
            </div>
          )}
        </div>

        {/* Categories */}
        <div className="form-group">
          <label className="form-label">{t('categories.title')}</label>
          <div className="checkbox-grid">
            {categories.map(category => (
              <label key={category._id} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category._id)}
                  onChange={() => handleCategoryToggle(category._id)}
                />
                <Icon name={category.icon} className="checkbox-icon" />
                <span className="checkbox-text">
                  {category.name[lang] || category.name.en}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Cooking time and servings */}
        <div className="form-row">
          <div className="form-group half">
            <label className="form-label">{t('recipes.cookingTime')}</label>
            <div className="input-with-suffix">
              <input
                type="number"
                className="form-input"
                value={cookingTime}
                onChange={e => setCookingTime(e.target.value ? Number(e.target.value) : '')}
                min={0}
              />
              <span className="input-suffix">{t('recipes.minutes')}</span>
            </div>
          </div>
          <div className="form-group half">
            <label className="form-label">{t('recipes.servings')}</label>
            <input
              type="number"
              className="form-input"
              value={servings}
              onChange={e => setServings(e.target.value ? Number(e.target.value) : '')}
              min={1}
            />
          </div>
        </div>

        {/* Ingredients */}
        <div className="form-group">
          <label className="form-label">{t('recipes.ingredients')}</label>
          <div className="ingredients-list">
            {ingredients.map((ing) => (
              <div key={ing.id} className="ingredient-row">
                <input
                  type="text"
                  className="form-input ingredient-name"
                  value={ing.name}
                  onChange={e => handleIngredientChange(ing.id, 'name', e.target.value)}
                  placeholder={t('recipes.ingredientName')}
                />
                <input
                  type="number"
                  className="form-input ingredient-amount"
                  value={ing.amount ?? ''}
                  onChange={e =>
                    handleIngredientChange(
                      ing.id,
                      'amount',
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                  placeholder={t('recipes.amount')}
                  step="any"
                />
                <select
                  className="form-select ingredient-unit"
                  value={ing.unit}
                  onChange={e => handleIngredientChange(ing.id, 'unit', e.target.value)}
                >
                  <option value="">{t('recipes.unit')}</option>
                  {units.map(unit => (
                    <option key={unit._id} value={unit._id}>
                      {unit.shortName[lang] || unit.shortName.en}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="remove-button"
                  onClick={() => handleRemoveIngredient(ing.id)}
                  disabled={ingredients.length === 1}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="add-button" onClick={handleAddIngredient}>
            + {t('recipes.addIngredient')}
          </button>
        </div>

        {/* Steps */}
        <div className="form-group">
          <label className="form-label">{t('recipes.steps')}</label>
          <div className="steps-list">
            {steps.map((step, idx) => (
              <div key={step.id} className="step-row">
                <span className="step-number">{idx + 1}.</span>
                <textarea
                  className="form-textarea step-text"
                  value={step.text}
                  onChange={e => handleStepChange(step.id, e.target.value)}
                  placeholder={t('recipes.stepDescription')}
                  rows={2}
                />
                <button
                  type="button"
                  className="remove-button"
                  onClick={() => handleRemoveStep(step.id)}
                  disabled={steps.length === 1}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="add-button" onClick={handleAddStep}>
            + {t('recipes.addStep')}
          </button>
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label">{t('recipes.tags')}</label>
          <div className="tags-container">
            {tags.map(tag => (
              <span key={tag} className="tag-chip">
                #{tag}
                <button type="button" onClick={() => handleRemoveTag(tag)}>
                  ✕
                </button>
              </span>
            ))}
            <div className="tag-input-wrapper">
              <input
                type="text"
                className="tag-input"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder={t('recipes.addTag')}
              />
              <button type="button" className="add-tag-button" onClick={handleAddTag}>
                +
              </button>
            </div>
          </div>
        </div>

        {/* Allergens */}
        <div className="form-group">
          <label className="form-label">{t('recipes.allergens')}</label>
          <div className="checkbox-grid compact">
            {allergens.map(allergen => (
              <label key={allergen._id} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedAllergens.includes(allergen._id)}
                  onChange={() => handleAllergenToggle(allergen._id)}
                />
                <span className="checkbox-text">
                  {allergen.name[lang] || allergen.name.en}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Nutrition */}
        <div className="form-group">
          <label className="form-label">{t('recipes.nutrition')}</label>
          <div className="nutrition-grid">
            <div className="nutrition-item">
              <input
                type="number"
                className="form-input"
                value={calories}
                onChange={e => setCalories(e.target.value ? Number(e.target.value) : '')}
                placeholder={t('recipes.calories')}
                min={0}
              />
              <span className="nutrition-label">{t('recipes.kcal')}</span>
            </div>
            <div className="nutrition-item">
              <input
                type="number"
                className="form-input"
                value={protein}
                onChange={e => setProtein(e.target.value ? Number(e.target.value) : '')}
                placeholder={t('recipes.protein')}
                min={0}
                step="0.1"
              />
              <span className="nutrition-label">{t('recipes.proteinLabel')}</span>
            </div>
            <div className="nutrition-item">
              <input
                type="number"
                className="form-input"
                value={fat}
                onChange={e => setFat(e.target.value ? Number(e.target.value) : '')}
                placeholder={t('recipes.fat')}
                min={0}
                step="0.1"
              />
              <span className="nutrition-label">{t('recipes.fatLabel')}</span>
            </div>
            <div className="nutrition-item">
              <input
                type="number"
                className="form-input"
                value={carbs}
                onChange={e => setCarbs(e.target.value ? Number(e.target.value) : '')}
                placeholder={t('recipes.carbs')}
                min={0}
                step="0.1"
              />
              <span className="nutrition-label">{t('recipes.carbsLabel')}</span>
            </div>
          </div>
        </div>

        {/* Comment */}
        <div className="form-group">
          <label className="form-label">{t('recipes.comment')}</label>
          <textarea
            className="form-textarea"
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder={t('recipes.commentPlaceholder')}
            rows={3}
          />
        </div>

        {/* Public toggle */}
        <div className="form-group">
          <label className="checkbox-item public-toggle">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={e => setIsPublic(e.target.checked)}
            />
            <span className="checkbox-text">{t('recipes.makePublic')}</span>
          </label>
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={() => navigate('/')}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="save-button" disabled={isSaving}>
            {isSaving ? t('common.loading') : t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
