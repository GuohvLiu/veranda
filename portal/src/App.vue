<script setup lang="ts">
import SiteHeader from "./components/SiteHeader.vue";
import HeroBlock from "./components/HeroBlock.vue";
import SiteCard from "./components/SiteCard.vue";
import UpdateFeed from "./components/UpdateFeed.vue";
import RepoList from "./components/RepoList.vue";
import SiteFooter from "./components/SiteFooter.vue";
import { sites } from "./config";
import { text } from "./config/text";
import { facts, updates, repos } from "./content";
import { useStatus } from "./status";

const metaOf = (id: string) => facts.find((f) => f.id === id)?.meta ?? [];
const { sites: probes, at } = useStatus();
</script>

<template>
  <SiteHeader />

  <HeroBlock :status="probes" :at="at" />

  <section class="sites">
    <div class="sec-head">
      <h2>{{ text.portal.sites.title }}</h2>
      <span class="sub">{{ text.portal.sites.sub }}</span>
      <a class="link" href="https://github.com/GuohvLiu" target="_blank" rel="noreferrer">
        {{ text.portal.sites.allOpen }} →
      </a>
    </div>

    <div class="cards">
      <SiteCard v-for="s in sites" :key="s.id" :site="s" :meta="metaOf(s.id)" />
    </div>
  </section>

  <section v-if="updates.length || repos.length" class="feed">
    <UpdateFeed v-if="updates.length" :updates="updates" />
    <RepoList v-if="repos.length" :repos="repos" />
  </section>

  <SiteFooter />
</template>

<style scoped>
.sites {
  padding: 40px 68px 0;
}

.sec-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-bottom: 19px;
}
h2 {
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.2px;
}
.sub {
  font-size: 12.5px;
  color: var(--v-faint);
}
.link {
  margin-left: auto;
  font-size: 12.5px;
  color: var(--v-brand);
}

.cards {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
}

.feed {
  display: grid;
  grid-template-columns: minmax(0, 640px) minmax(0, 1fr);
  gap: 96px;
  padding: 40px 68px 0;
}

/* 四档往下收：宽屏先减列，平板两列，手机一列，小屏再把边距和字号压一档 */
@media (max-width: 1180px) {
  .sites,
  .feed {
    padding: 28px 32px 0;
  }
  .feed {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  .cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
}

@media (max-width: 900px) {
  .sites,
  .feed {
    padding: 24px 24px 0;
  }
  .feed {
    gap: 32px;
  }
  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .sites,
  .feed {
    padding: 22px 16px 0;
  }
  .sec-head {
    margin-bottom: 14px;
  }
  h2 {
    font-size: 17px;
  }
  .feed {
    gap: 26px;
  }
  .cards {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
