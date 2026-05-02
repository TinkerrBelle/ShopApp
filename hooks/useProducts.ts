import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export const useProducts = () =>
    useQuery({
        queryKey: ['products'],
        queryFn: api.getProducts,
        staleTime: 5 * 60 * 1000,
    });

export const useProduct = (id: number) =>
    useQuery({
        queryKey: ['product', id],
        queryFn: () => api.getProduct(id),
        staleTime: 5 * 60 * 1000,
    });

export const useCategories = () =>
    useQuery({
        queryKey: ['categories'],
        queryFn: api.getCategories,
        staleTime: 10 * 60 * 1000,
    });