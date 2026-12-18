<?php
require_once __DIR__ . '/BaseServices.php';
require_once __DIR__ . '/../dao/OrderDao.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../dao/ItemDao.php';

class OrderService extends BaseService
{
    protected $buyer_dao;
    protected $item_dao;

    public function __construct($dao = null, $buyer_dao = null, $item_dao = null)
    {
        parent::__construct($dao ?: new OrderDao());
        $this->entity_name = 'Order';
        $this->buyer_dao = $buyer_dao ?: new UserDao();
        $this->item_dao = $item_dao ?: new ItemDao();
    }

    /** Create the order AND mark the item sold - both or neither (transaction). */
    public function add($entity, $current_user = null)
    {
        if (!$this->is_admin($current_user)) {
            // never trust buyer or price from the browser
            $entity['buyer_id'] = $current_user['id'];
            Validator::required($entity, ['item_id']);
            $item = $this->item_dao->get_by_id($entity['item_id']);
            $entity['total_price'] = $item['price'] ?? null;
            if (!$item) {
                throw new NotFoundException('Item not found.');
            }
        }
        $this->validate($entity);

        $this->dao->begin_transaction();
        try {
            if (!$this->item_dao->mark_sold($entity['item_id'])) {
                throw new ValidationException('The item is not available for purchase.');
            }
            $created = $this->dao->add($entity);
            $this->dao->commit();
        } catch (Exception $e) {
            $this->dao->rollback();
            throw $e;
        }
        return $this->dao->get_by_id((int) ($created['order_id'] ?? $created['id']));
    }

    /** The item of an order cannot be changed - delete the order and create a new one. */
    public function update($entity, $id, $current_user = null)
    {
        unset($entity['item_id']);
        return parent::update($entity, $id);
    }

    /** Deleting (cancelling) an order puts the item back in the shop. */
    public function delete($id, $current_user = null)
    {
        $order = $this->get_by_id($id);
        parent::delete($id);
        $this->item_dao->update(['status' => 'available'], $order['item_id']);
    }

    public function get_for_user($user)
    {
        return $user['role'] === Roles::ADMIN
            ? $this->dao->get_all()
            : $this->dao->get_by_buyer_id($user['id']);
    }

    public function get_by_id_for($id, $user)
    {
        $order = $this->get_by_id($id);
        $this->check_owner($order['buyer_id'], $user);
        return $order;
    }

    public function get_by_buyer_for($buyer_id, $user)
    {
        $this->check_owner($buyer_id, $user);
        return $this->get_by_buyer_id($buyer_id);
    }

    public function get_by_buyer_id($buyer_id)
    {
        Validator::integer($buyer_id, 'buyer_id', 1);
        return $this->dao->get_by_buyer_id($buyer_id);
    }

    protected function validate($entity, $id = null)
    {
        if ($id === null) {
            Validator::required($entity, ['buyer_id', 'item_id', 'total_price']);
        }
        if (array_key_exists('buyer_id', $entity)) {
            Validator::integer($entity['buyer_id'], 'buyer_id', 1);
            if (!$this->buyer_dao->get_by_id($entity['buyer_id'])) {
                throw new NotFoundException('Buyer not found.');
            }
        }
        if (array_key_exists('item_id', $entity)) {
            Validator::integer($entity['item_id'], 'item_id', 1);
            $item = $this->item_dao->get_by_id($entity['item_id']);
            if (!$item) {
                throw new NotFoundException('Item not found.');
            }
            if ($item['status'] !== 'available') {
                throw new ValidationException('The item is not available for purchase.');
            }
            if (array_key_exists('buyer_id', $entity) &&
                (int) $item['seller_id'] === (int) $entity['buyer_id']) {
                throw new ValidationException('A seller cannot purchase their own item.');
            }
        }
        if (array_key_exists('total_price', $entity) &&
            (!is_numeric($entity['total_price']) || (float) $entity['total_price'] <= 0)) {
            throw new ValidationException("Field 'total_price' must be a positive number.");
        }
    }
}