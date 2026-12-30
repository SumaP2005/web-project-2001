<?php
require_once __DIR__ . '/BaseServices.php';
require_once __DIR__ . '/../dao/ItemImageDao.php';
require_once __DIR__ . '/../dao/ItemDao.php';

class ItemImageService extends BaseService
{
    protected $item_dao;

    public function __construct($dao = null, $item_dao = null)
    {
        parent::__construct($dao ?: new ItemImageDao());
        $this->entity_name = 'Item image';
        $this->item_dao = $item_dao ?: new ItemDao();
    }

    public function add($entity, $current_user = null)
    {
        $entity = $this->normalize($entity);
        $this->validate($entity);
        $this->check_item_owner($entity['item_id'], $current_user);
        $created = $this->dao->add($entity);
        $id = (int) ($created['image_id'] ?? $created['id']);
        return $this->dao->get_by_id($id);
    }

    public function update($entity, $id, $current_user = null)
    {
        $image = $this->get_by_id($id);
        $this->check_item_owner($image['item_id'], $current_user);
        if (isset($entity['item_id'])) {
            $this->check_item_owner($entity['item_id'], $current_user);
        }
        return parent::update($this->normalize($entity), $id);
    }

    public function delete($id, $current_user = null)
    {
        $image = $this->get_by_id($id);
        $this->check_item_owner($image['item_id'], $current_user);
        parent::delete($id);
    }

    /** An image belongs to whoever sells the item. */
    private function check_item_owner($item_id, $current_user)
    {
        $item = $this->item_dao->get_by_id($item_id);
        if (!$item) {
            throw new NotFoundException('Item not found.');
        }
        $this->check_owner($item['seller_id'], $current_user);
    }

    /** MySQL needs 0/1: PDO would send false as an empty string. */
    private function normalize($entity)
    {
        if (isset($entity['is_primary']) && is_bool($entity['is_primary'])) {
            $entity['is_primary'] = (int) $entity['is_primary'];
        }
        return $entity;
    }

    public function get_by_item_id($item_id)
    {
        Validator::integer($item_id, 'item_id', 1);
        return $this->dao->get_by_item_id($item_id);
    }

    protected function validate($entity, $id = null)
    {
        if ($id === null) {
            Validator::required($entity, ['item_id', 'image_url']);
        }
        if (array_key_exists('item_id', $entity)) {
            Validator::integer($entity['item_id'], 'item_id', 1);
            if (!$this->item_dao->get_by_id($entity['item_id'])) {
                throw new NotFoundException('Item not found.');
            }
        }
        if (array_key_exists('image_url', $entity)) {
            Validator::length($entity['image_url'], 'image_url', 1, 255);
            Validator::url($entity['image_url'], 'image_url');
        }
        if (array_key_exists('is_primary', $entity) &&
            !in_array($entity['is_primary'], [true, false, 0, 1, '0', '1'], true)) {
            throw new ValidationException("Field 'is_primary' must be boolean.");
        }
    }
}