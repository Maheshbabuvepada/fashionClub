
package com.example.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.pro1.Orders;

public interface OrderRepository extends JpaRepository<Orders, Integer> {
    List<Orders> findByCustomerId(Integer customerId);
}
