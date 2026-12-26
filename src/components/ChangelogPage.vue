<template>
  <div class="mfs-w-full">
    <!-- Header -->
    <section class="changelog-header mfs-surface mfs-border-none mfs-border-b">
      <div class="mfs-container">
        <div class="mfs-flex mfs-items-center mfs-justify-between mfs-flex-wrap mfs-gap-3 mfs-mb-2">
          <h1 class="changelog-title mfs-text mfs-font-bold mfs-m-0">Changelog</h1>
          <Badge variant="surface" size="sm">
            {{ releases.length }} Releases
          </Badge>
        </div>
        <p class="changelog-caption mfs-text-muted">
          Release history, new components, theme refinements, and bug fixes for @mfs-atomic/ui.
        </p>

        <!-- Filter & Search bar -->
        <div class="mfs-flex mfs-items-center mfs-justify-between mfs-flex-wrap mfs-gap-3">
          <div class="mfs-flex mfs-gap-2 mfs-flex-wrap mfs-min-w-0">
            <Button
              v-for="filter in filterOptions"
              :key="filter"
              :variant="activeType === filter ? 'primary' : 'surface'"
              size="sm"
              @click="activeType = filter"
            >
              {{ filter }}
            </Button>
          </div>

          <IconField class="changelog-search-box">
            <InputIcon>
              <Search :size="14" />
            </InputIcon>
            <Input
              v-model="searchQuery"
              type="text"
              placeholder="Filter releases..."
              aria-label="Filter changelog releases"
            />
          </IconField>
        </div>
      </div>
    </section>

    <!-- Releases List -->
    <section class="changelog-list-section">
      <div class="mfs-container">
        <div v-if="filteredReleases.length === 0" class="mfs-surface mfs-rounded-lg mfs-p-6 mfs-text-center">
          <p class="mfs-text-muted mfs-m-0">
            No changelog entries match "{{ searchQuery }}"<span v-if="activeType !== 'All'"> in {{ activeType }}</span>.
          </p>
        </div>

        <div v-else class="mfs-flex mfs-flex-col mfs-gap-6">
          <Card
            v-for="release in filteredReleases"
            :key="release.version"
            bordered
          >
            <template #header>
              <div class="mfs-flex mfs-items-center mfs-justify-between mfs-flex-wrap mfs-gap-2 mfs-w-full">
                <div class="mfs-flex mfs-items-center mfs-gap-2 mfs-flex-wrap">
                  <h2 class="changelog-version mfs-text mfs-font-bold mfs-m-0">
                    v{{ release.version }}
                  </h2>
                  <Badge
                    v-if="release.version === latestVersion"
                    variant="primary"
                    size="sm"
                  >
                    Latest
                  </Badge>
                </div>

                <div
                  v-if="release.date"
                  class="mfs-inline-flex mfs-items-center mfs-gap-1-5 mfs-text-sm mfs-text-muted"
                >
                  <Calendar :size="14" />
                  <span>{{ release.date }}</span>
                </div>
              </div>
            </template>

            <div class="mfs-flex mfs-flex-col mfs-gap-4">
              <div
                v-for="section in release.sections"
                :key="`${release.version}-${section.type}`"
                class="mfs-flex mfs-flex-col mfs-gap-2"
              >
                <div>
                  <Badge :variant="getSectionVariant(section.type)" size="sm">
                    {{ section.type }}
                  </Badge>
                </div>

                <ul class="changelog-items mfs-text mfs-text-sm">
                  <li
                    v-for="(segments, itemIdx) in section.items"
                    :key="itemIdx"
                    class="changelog-item mfs-break-words"
                  >
                    <template v-for="(seg, segIdx) in segments" :key="segIdx">
                      <code
                        v-if="seg.code"
                        class="changelog-code mfs-surface-subtle mfs-rounded-sm mfs-font-mono mfs-text-xs"
                      >{{ seg.text }}</code>
                      <template v-else>{{ seg.text }}</template>
                    </template>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Calendar, Search } from 'lucide-vue-next'
import changelogRaw from '../../CHANGELOG.md?raw'
import { Badge, Button, Card, IconField, Input, InputIcon } from '../lib'

type FilterOption = 'All' | 'Added' | 'Changed' | 'Fixed'
type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'surface'

interface InlineSegment {
  text: string
  code: boolean
}

interface ChangelogSection {
  type: string
  rawItems: string[]
  items: InlineSegment[][]
}

interface ChangelogRelease {
  version: string
  date: string
  sections: ChangelogSection[]
}

const parseInlineCode = (text: string): InlineSegment[] => {
  const segments: InlineSegment[] = []
  const codePattern = /`([^`]+)`/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = codePattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), code: false })
    }
    segments.push({ text: match[1], code: true })
    lastIndex = codePattern.lastIndex
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), code: false })
  }

  return segments.length > 0 ? segments : [{ text, code: false }]
}

const parseChangelog = (raw: string): ChangelogRelease[] => {
  const parsed: ChangelogRelease[] = []
  let currentRelease: ChangelogRelease | null = null
  let currentSection: ChangelogSection | null = null

  for (const line of raw.split(/\r?\n/)) {
    const releaseMatch = line.match(/^##\s+\[([^\]]+)\](?:\s*-\s*(.+))?$/)
    if (releaseMatch) {
      currentRelease = {
        version: releaseMatch[1].trim(),
        date: releaseMatch[2]?.trim() ?? '',
        sections: []
      }
      parsed.push(currentRelease)
      currentSection = null
      continue
    }

    const sectionMatch = line.match(/^###\s+(.+)$/)
    if (sectionMatch && currentRelease) {
      currentSection = {
        type: sectionMatch[1].trim(),
        rawItems: [],
        items: []
      }
      currentRelease.sections.push(currentSection)
      continue
    }

    const itemMatch = line.match(/^-\s+(.+)$/)
    if (itemMatch && currentSection) {
      const text = itemMatch[1].trim()
      currentSection.rawItems.push(text)
      currentSection.items.push(parseInlineCode(text))
    }
  }

  return parsed
}

const releases = parseChangelog(changelogRaw)
const latestVersion = releases[0]?.version ?? ''

const filterOptions: FilterOption[] = ['All', 'Added', 'Changed', 'Fixed']
const activeType = ref<FilterOption>('All')
const searchQuery = ref('')

const getSectionVariant = (type: string): BadgeVariant => {
  const normalized = type.toLowerCase()
  if (normalized === 'added') return 'success'
  if (normalized === 'changed') return 'warning'
  if (normalized === 'fixed') return 'primary'
  return 'surface'
}

const filteredReleases = computed<ChangelogRelease[]>(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return releases
    .map((release) => {
      const versionMatches =
        !query ||
        release.version.toLowerCase().includes(query) ||
        release.date.toLowerCase().includes(query)

      const sections = release.sections
        .filter((section) => activeType.value === 'All' || section.type === activeType.value)
        .map((section) => {
          if (!query || versionMatches || section.type.toLowerCase().includes(query)) {
            return section
          }
          const matchingIndices = section.rawItems
            .map((rawItem, idx) => (rawItem.toLowerCase().includes(query) ? idx : -1))
            .filter((idx) => idx !== -1)

          if (matchingIndices.length === 0) return null

          return {
            type: section.type,
            rawItems: matchingIndices.map((idx) => section.rawItems[idx]),
            items: matchingIndices.map((idx) => section.items[idx])
          }
        })
        .filter((section): section is ChangelogSection => section !== null)

      if (sections.length === 0) return null

      return {
        ...release,
        sections
      }
    })
    .filter((release): release is ChangelogRelease => release !== null)
})
</script>

<style scoped>
.changelog-header {
  padding: 32px 0 24px;
}

.changelog-title {
  font-size: 1.75rem;
  letter-spacing: -0.02em;
}

.changelog-caption {
  font-size: 0.9375rem;
  margin: 0 0 20px;
  max-width: 640px;
  line-height: 1.6;
}

.changelog-search-box {
  width: 240px;
  max-width: 100%;
}

.changelog-list-section {
  padding: 32px 0 64px;
}

.changelog-version {
  font-size: 1.25rem;
  letter-spacing: -0.01em;
}

.changelog-items {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.changelog-item {
  line-height: 1.6;
}

.changelog-code {
  padding: 2px 6px;
  border: 1px solid var(--border, transparent);
  word-break: break-word;
}

@media (max-width: 640px) {
  .changelog-header {
    padding: 24px 0 20px;
  }

  .changelog-search-box {
    width: 100%;
  }

  .changelog-list-section {
    padding: 24px 0 48px;
  }
}
</style>
