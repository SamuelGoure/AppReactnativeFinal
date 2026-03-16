// services/demo-data.ts
// Mode démo : données offline pour la présentation du TP sans backend

import { storage } from './storage';
import { Dish, Order, Restaurant } from '@/types';
import { User } from '@/services/auth';

// ─────────────────────────────────────────
// Credentials démo
// ─────────────────────────────────────────
export const DEMO_CREDENTIALS = {
    email: 'demo@foodiespot.fr',
    password: 'demo1234',
};

const DEMO_MODE_KEY = 'demo_mode';

// Cache mémoire pour éviter des lectures AsyncStorage répétées
let _demoModeCache: boolean | null = null;

export const isDemoMode = async (): Promise<boolean> => {
    if (_demoModeCache !== null) return _demoModeCache;
    const val = await storage.getItem<string>(DEMO_MODE_KEY);
    _demoModeCache = val === 'true';
    return _demoModeCache;
};

export const setDemoMode = async (value: boolean): Promise<void> => {
    _demoModeCache = value;
    if (value) {
        await storage.setItem(DEMO_MODE_KEY, 'true');
    } else {
        await storage.removeItem(DEMO_MODE_KEY);
    }
};

// ─────────────────────────────────────────
// Utilisateur démo
// ─────────────────────────────────────────
export const DEMO_USER: User = {
    id: 'demo-user-1',
    email: 'demo@foodiespot.fr',
    firstName: 'Demo',
    lastName: 'User',
    name: 'Demo User',
    phone: '+33 6 00 00 00 00',
    addresses: [
        {
            id: 'addr-1',
            label: 'Domicile',
            street: '42 rue de la Paix',
            apartment: 'Apt 3B',
            city: 'Paris',
            postalCode: '75001',
            country: 'France',
            latitude: 48.8698,
            longitude: 2.3309,
            isDefault: true,
        },
    ],
    favoriteRestaurants: ['demo-r1', 'demo-r3'],
};

export const DEMO_TOKENS = {
    accessToken: 'demo-access-token-foodiespot',
    refreshToken: 'demo-refresh-token-foodiespot',
    expiresIn: 86400,
};

// ─────────────────────────────────────────
// Restaurants démo
// ─────────────────────────────────────────
export const DEMO_RESTAURANTS: Restaurant[] = [
    {
        id: 'demo-r1',
        name: 'Bistro Parisien',
        cuisine: 'Français',
        description: 'Cuisine française traditionnelle avec des produits frais du marché.',
        image: 'https://picsum.photos/seed/bistro/400/300',
        rating: 4.7,
        reviewsCount: 234,
        deliveryTime: { min: 25, max: 35 },
        distance: 0.8,
        priceRange: '€€',
        address: '15 rue Montorgueil, 75001 Paris',
        phone: '+33 1 42 33 44 55',
        coordinates: { latitude: 48.8637, longitude: 2.3479 },
        isOpen: true,
        isFavorite: true,
    },
    {
        id: 'demo-r2',
        name: 'Tokyo Roll',
        cuisine: 'Japonais',
        description: "Sushis et rolls artisanaux préparés avec du poisson frais livré chaque matin.",
        image: 'https://picsum.photos/seed/sushi/400/300',
        rating: 4.5,
        reviewsCount: 189,
        deliveryTime: { min: 30, max: 45 },
        distance: 1.2,
        priceRange: '€€€',
        address: '8 rue Sainte-Anne, 75001 Paris',
        phone: '+33 1 42 97 81 23',
        coordinates: { latitude: 48.8653, longitude: 2.3352 },
        isOpen: true,
        isFavorite: false,
    },
    {
        id: 'demo-r3',
        name: 'Pizza Napoli',
        cuisine: 'Italien',
        description: "Pizzas napolitaines au feu de bois, pâte fine et ingrédients importés d'Italie.",
        image: 'https://picsum.photos/seed/pizza/400/300',
        rating: 4.3,
        reviewsCount: 312,
        deliveryTime: { min: 20, max: 30 },
        distance: 0.5,
        priceRange: '€€',
        address: "3 place de l'Opéra, 75009 Paris",
        phone: '+33 1 47 42 15 66',
        coordinates: { latitude: 48.8713, longitude: 2.3316 },
        isOpen: true,
        isFavorite: true,
    },
    {
        id: 'demo-r4',
        name: 'Green Bowl',
        cuisine: 'Healthy',
        description: 'Bowls healthy, salades composées et jus pressés pour une alimentation équilibrée.',
        image: 'https://picsum.photos/seed/healthy/400/300',
        rating: 4.6,
        reviewsCount: 156,
        deliveryTime: { min: 15, max: 25 },
        distance: 0.3,
        priceRange: '€€',
        address: '22 boulevard Haussmann, 75009 Paris',
        phone: '+33 1 53 43 22 11',
        coordinates: { latitude: 48.8738, longitude: 2.3274 },
        isOpen: true,
        isFavorite: false,
    },
    {
        id: 'demo-r5',
        name: 'Burger Factory',
        cuisine: 'Burger',
        description: 'Burgers artisanaux avec viande française élevée en plein air et frites maison.',
        image: 'https://picsum.photos/seed/burger/400/300',
        rating: 4.4,
        reviewsCount: 421,
        deliveryTime: { min: 20, max: 35 },
        distance: 1.5,
        priceRange: '€',
        address: '55 rue du Faubourg Saint-Antoine, 75011 Paris',
        phone: '+33 1 43 44 55 66',
        coordinates: { latitude: 48.8531, longitude: 2.3719 },
        isOpen: true,
        isFavorite: false,
    },
];

// ─────────────────────────────────────────
// Menus démo
// ─────────────────────────────────────────
const DISHES_R1: Dish[] = [
    { id: 'demo-d1-1', restaurantId: 'demo-r1', name: "Soupe à l'oignon", description: 'Gratinée au four avec fromage comté', price: 9.50, image: 'https://picsum.photos/seed/soup/400/300', category: 'Entrées', isAvailable: true },
    { id: 'demo-d1-2', restaurantId: 'demo-r1', name: 'Steak-frites', description: 'Entrecôte française, frites maison, sauce béarnaise', price: 18.90, image: 'https://picsum.photos/seed/steak/400/300', category: 'Plats', isAvailable: true },
    { id: 'demo-d1-3', restaurantId: 'demo-r1', name: 'Crème brûlée', description: 'Crème vanille, caramel croustillant', price: 7.00, image: 'https://picsum.photos/seed/creme/400/300', category: 'Desserts', isAvailable: true },
    { id: 'demo-d1-4', restaurantId: 'demo-r1', name: 'Salade niçoise', description: 'Thon, olives, tomates, œufs, anchois', price: 11.50, image: 'https://picsum.photos/seed/salad/400/300', category: 'Entrées', isAvailable: true },
    { id: 'demo-d1-5', restaurantId: 'demo-r1', name: 'Magret de canard', description: 'Magret rôti, sauce aux cerises, purée maison', price: 22.00, image: 'https://picsum.photos/seed/duck/400/300', category: 'Plats', isAvailable: true },
];

const DISHES_R2: Dish[] = [
    { id: 'demo-d2-1', restaurantId: 'demo-r2', name: 'California Roll (8 pcs)', description: 'Saumon, avocat, concombre, sésame', price: 12.90, image: 'https://picsum.photos/seed/cali/400/300', category: 'Rolls', isAvailable: true },
    { id: 'demo-d2-2', restaurantId: 'demo-r2', name: 'Sashimi Saumon (10 pcs)', description: 'Saumon frais, gingembre, wasabi', price: 16.50, image: 'https://picsum.photos/seed/sashimi/400/300', category: 'Sashimi', isAvailable: true },
    { id: 'demo-d2-3', restaurantId: 'demo-r2', name: 'Ramen Tonkotsu', description: 'Bouillon de porc, chashu, œuf mollet, nori', price: 14.90, image: 'https://picsum.photos/seed/ramen/400/300', category: 'Soupes', isAvailable: true },
    { id: 'demo-d2-4', restaurantId: 'demo-r2', name: 'Gyoza (6 pcs)', description: 'Raviolis porc & chou, sauce ponzu', price: 8.50, image: 'https://picsum.photos/seed/gyoza/400/300', category: 'Entrées', isAvailable: true },
];

const DISHES_R3: Dish[] = [
    { id: 'demo-d3-1', restaurantId: 'demo-r3', name: 'Margherita', description: 'Tomate, mozzarella di buffala, basilic frais', price: 13.50, image: 'https://picsum.photos/seed/margherita/400/300', category: 'Pizzas', isAvailable: true, allergens: ['gluten', 'lactose'] },
    { id: 'demo-d3-2', restaurantId: 'demo-r3', name: 'Quattro Formaggi', description: 'Mozzarella, gorgonzola, parmesan, chèvre', price: 15.90, image: 'https://picsum.photos/seed/quattro/400/300', category: 'Pizzas', isAvailable: true, allergens: ['gluten', 'lactose'] },
    { id: 'demo-d3-3', restaurantId: 'demo-r3', name: 'Tiramisu', description: 'Recette maison, mascarpone, café, cacao', price: 6.50, image: 'https://picsum.photos/seed/tiramisu/400/300', category: 'Desserts', isAvailable: true, allergens: ['gluten', 'œufs', 'lactose'] },
    { id: 'demo-d3-4', restaurantId: 'demo-r3', name: 'Diavola', description: 'Tomate, mozzarella, salami piquant, piment', price: 14.90, image: 'https://picsum.photos/seed/diavola/400/300', category: 'Pizzas', isAvailable: true },
];

const DISHES_R4: Dish[] = [
    { id: 'demo-d4-1', restaurantId: 'demo-r4', name: 'Buddha Bowl', description: 'Quinoa, avocat, pois chiches rôtis, légumes grillés, tahini', price: 13.90, image: 'https://picsum.photos/seed/buddha/400/300', category: 'Bowls', isAvailable: true },
    { id: 'demo-d4-2', restaurantId: 'demo-r4', name: 'Smoothie Bowl Açaï', description: 'Açaï, banane, granola, fruits frais, miel', price: 10.50, image: 'https://picsum.photos/seed/acai/400/300', category: 'Bowls', isAvailable: true },
    { id: 'demo-d4-3', restaurantId: 'demo-r4', name: 'Wrap Poulet', description: 'Poulet grillé, avocat, salade, tomates, sauce yaourt', price: 11.90, image: 'https://picsum.photos/seed/wrap/400/300', category: 'Wraps', isAvailable: true },
];

const DISHES_R5: Dish[] = [
    { id: 'demo-d5-1', restaurantId: 'demo-r5', name: 'Classic Burger', description: 'Steak haché charolais, cheddar, salade, tomate, cornichons', price: 12.90, image: 'https://picsum.photos/seed/classic/400/300', category: 'Burgers', isAvailable: true, allergens: ['gluten', 'lactose'] },
    { id: 'demo-d5-2', restaurantId: 'demo-r5', name: 'Double Smash', description: 'Double patty, sauce maison, oignons caramélisés', price: 16.50, image: 'https://picsum.photos/seed/smash/400/300', category: 'Burgers', isAvailable: true },
    { id: 'demo-d5-3', restaurantId: 'demo-r5', name: 'Frites maison', description: 'Frites fraîches, sel de Guérande', price: 4.50, image: 'https://picsum.photos/seed/fries/400/300', category: 'Accompagnements', isAvailable: true },
    { id: 'demo-d5-4', restaurantId: 'demo-r5', name: 'Chicken Burger', description: 'Poulet croustillant, coleslaw, sauce buffalo', price: 13.90, image: 'https://picsum.photos/seed/chicken/400/300', category: 'Burgers', isAvailable: true },
];

export const DEMO_MENUS: Record<string, Dish[]> = {
    'demo-r1': DISHES_R1,
    'demo-r2': DISHES_R2,
    'demo-r3': DISHES_R3,
    'demo-r4': DISHES_R4,
    'demo-r5': DISHES_R5,
};

// ─────────────────────────────────────────
// Commandes démo (historique)
// ─────────────────────────────────────────
export const DEMO_ORDERS: Order[] = [
    {
        id: 'demo-o1',
        restaurantId: 'demo-r1',
        restaurantName: 'Bistro Parisien',
        items: [
            { dish: DISHES_R1[1], quantity: 1 },
            { dish: DISHES_R1[0], quantity: 2 },
        ],
        total: 37.90,
        deliveryFee: 3.50,
        status: 'delivered',
        createdAt: new Date(Date.now() - 2 * 86400 * 1000),
        estimatedDeliveryTime: new Date(Date.now() - 2 * 86400 * 1000 + 30 * 60 * 1000),
        deliveryAddress: '42 rue de la Paix, 75001 Paris',
        driverInfo: { name: 'Jean Dupont', phone: '+33 6 12 34 56 78' },
    },
    {
        id: 'demo-o2',
        restaurantId: 'demo-r5',
        restaurantName: 'Burger Factory',
        items: [
            { dish: DISHES_R5[1], quantity: 2 },
            { dish: DISHES_R5[2], quantity: 2 },
        ],
        total: 42.00,
        deliveryFee: 3.50,
        status: 'delivered',
        createdAt: new Date(Date.now() - 7 * 86400 * 1000),
        estimatedDeliveryTime: new Date(Date.now() - 7 * 86400 * 1000 + 25 * 60 * 1000),
        deliveryAddress: '42 rue de la Paix, 75001 Paris',
        driverInfo: { name: 'Sophie Martin', phone: '+33 6 87 65 43 21' },
    },
];

// Crée une commande demo avec statut 'preparing' (simule une vraie commande)
export const createDemoOrder = (payload: {
    restaurantId: string;
    restaurantName: string;
    items: any[];
    deliveryAddress: string;
    deliveryFee: number;
    total: number;
}): Order => ({
    id: `demo-order-${Date.now()}`,
    ...payload,
    status: 'preparing',
    createdAt: new Date(),
    estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000),
    driverInfo: { name: 'Ali Hassan', phone: '+33 6 55 44 33 22' },
});
