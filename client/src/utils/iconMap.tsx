import { ComponentType } from 'react';
import {
  GiBookCover,
  GiCog,
  GiFruitBowl,
  GiHotMeal,
  GiFriedEggs,
  GiChickenOven,
  GiMeat,
  GiFishCooked,
  GiCarrot,
  GiWrappedSweet,
  GiSaucepan,
  GiRiceCooker,
  GiNoodles,
  GiCookingPot,
  GiSlicedBread,
  GiCupcake,
  GiStairsCake,
  GiCookie,
  GiSpiralLollipop,
  GiMasonJar,
  GiCoffeeCup,
  GiForkKnifeSpoon,
  GiMilkCarton,
  GiEggClutch,
  GiWheat,
  GiAcorn,
  GiPeanut,
  GiBeanstalk,
  GiTropicalFish,
  GiShrimp,
  GiStrawberry,
  GiOrange,
  GiHoneyJar,
  GiSesame,
} from 'react-icons/gi';

const iconMap: Record<string, ComponentType> = {
  // Special icons
  GiBookCover,
  GiCog,
  // Categories - map DB names to actual icons
  GiSalad: GiFruitBowl,
  GiHotMeal,
  GiFriedEggs,
  GiChickenOven,
  GiMeat,
  GiFishCooked,
  GiCarrot,
  GiWrappedSweet,
  GiSaucepan,
  GiRiceCooker,
  GiNoodles,
  GiCookingPot,
  GiSlicedBread,
  GiCupcake,
  GiBirthdayCake: GiStairsCake,
  GiCookie,
  GiCandy: GiSpiralLollipop,
  GiJam: GiMasonJar,
  GiCoffeeCup,
  GiForkKnifeSpoon,
  // Allergens
  GiMilkCarton,
  GiEggClutch,
  GiWheat,
  GiAcorn,
  GiPeanut,
  GiSoybean: GiBeanstalk,
  GiFish: GiTropicalFish,
  GiShrimp,
  GiStrawberry,
  GiOrange,
  GiHoneyJar,
  GiSesame,
};

interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className }: IconProps) {
  const IconComponent = iconMap[name];
  if (!IconComponent) {
    return <span className={className}>{name}</span>;
  }
  return <IconComponent className={className} />;
}
