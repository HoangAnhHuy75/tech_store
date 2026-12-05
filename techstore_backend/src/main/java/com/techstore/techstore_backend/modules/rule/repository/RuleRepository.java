package com.techstore.techstore_backend.modules.rule.repository;

import com.techstore.techstore_backend.modules.rule.entity.Rule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RuleRepository extends JpaRepository<Rule,Integer> {
    public List<Rule> findRuleByCampaignId(Integer campaignId);
}
