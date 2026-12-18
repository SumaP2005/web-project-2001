<?php
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../dao/CategoryDao.php';
require_once __DIR__ . '/../dao/ItemDao.php';
require_once __DIR__ . '/../dao/OrderDao.php';
require_once __DIR__ . '/../dao/ReviewDao.php';
require_once __DIR__ . '/../../utils/Roles.php';

/** Personalised numbers for the dashboard. Owns no table - it combines DAOs. */
class DashboardService
{
    public function get_for_user($user)
    {
        $items = (new ItemDao())->get_all();
        $reviews = (new ReviewDao())->get_all();
        $orders = new OrderDao();

        if ($user['role'] === Roles::ADMIN) {
            $all_orders = $orders->get_all();
            $cards = [
                'Users' => (new UserDao())->count_all(),
                'Categories' => (new CategoryDao())->count_all(),
                'Items' => count($items),
                'Orders' => count($all_orders),
                'Reviews' => count($reviews),
                'Revenue (KM)' => number_format(array_sum(array_column($all_orders, 'total_price')), 2)
            ];
        } else {
            $my_orders = $orders->get_by_buyer_id($user['id']);
            $cards = [
                'My orders' => count($my_orders),
                'Spent (KM)' => number_format(array_sum(array_column($my_orders, 'total_price')), 2),
                'My reviews' => count(array_filter($reviews, fn($r) => (int) $r['user_id'] === (int) $user['id']))
            ];
            if ($user['role'] === Roles::SELLER) {
                $mine = (new ItemDao())->get_by_seller_id($user['id']);
                $sold = array_filter($mine, fn($i) => $i['status'] === 'sold');
                $cards['My listings'] = count($mine);
                $cards['Sold'] = count($sold);
                $cards['Sales (KM)'] = number_format(array_sum(array_column($sold, 'price')), 2);
            }
        }

        return ['role' => $user['role'], 'cards' => $cards];
    }
}