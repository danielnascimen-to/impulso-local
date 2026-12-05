package com.transformafuturos.impulsolocal.util;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Set;

public final class PageUtils {

    public static final int DEFAULT_PAGE_SIZE = 12;
    public static final int MAX_PAGE_SIZE = 50;

    private PageUtils() {
    }

    public static Pageable sanitize(Pageable pageable, Set<String> allowedSortFields, Sort defaultSort) {
        int page = (pageable == null) ? 0 : Math.max(0, pageable.getPageNumber());
        int requestedSize = (pageable == null || pageable.getPageSize() <= 0)
                ? DEFAULT_PAGE_SIZE
                : pageable.getPageSize();
        int size = Math.min(requestedSize, MAX_PAGE_SIZE);

        Sort safeSort = defaultSort;
        if (pageable != null && pageable.getSort().isSorted()) {
            List<Sort.Order> validOrders = pageable.getSort().stream()
                    .filter(order -> allowedSortFields.contains(order.getProperty()))
                    .toList();
            if (!validOrders.isEmpty()) {
                safeSort = Sort.by(validOrders);
            }
        }

        return PageRequest.of(page, size, safeSort);
    }
}
