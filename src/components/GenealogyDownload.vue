<template>
  <div class="download-wrap">
    <div v-if="hasData" class="download-bar" :style="{ top: barTop + 'px' }">
      <span class="bar-label">家谱下载</span>
      <span class="field-label">颜色</span>
      <select v-model="color" class="ver-select">
        <option value="color">彩色</option>
        <option value="ink">黑白</option>
      </select>
      <button type="button" class="download-btn" title="在打印对话框中选择「另存为 PDF」" @click="handlePrint">下载 PDF</button>
    </div>
    <iframe v-if="hasData" ref="bookFrame" class="book-frame" :srcdoc="bookHtml" title="家谱预览"></iframe>
    <div v-else class="empty-tip">请先打开家谱 JSON 文件</div>
  </div>
</template>

<script>
import { inject } from 'vue'
import { buildBookHtml } from '@/utils/book'

export default {
  name: 'GenealogyDownload',
  setup: function() {
    return {
      globalVars: inject('globalVars')
    }
  },
  data: function() {
    return {
      barTop: 126,
      color: 'color'
    }
  },
  mounted: function() {
    // 悬浮栏定位到导航栏正下方（导航栏在打开家谱数据后才渲染）
    const nav = document.querySelector('.el-menu')
    if (nav) {
      this.barTop = Math.round(nav.getBoundingClientRect().bottom) + 12
    }
  },
  computed: {
    hasData: function() {
      const gv = this.globalVars || {}
      return !!gv.allPeople && Object.keys(gv.allPeople).length > 0
    },
    bookHtml: function() {
      const gv = this.globalVars || {}
      return buildBookHtml({
        allPeople: gv.allPeople || {},
        meta: gv.meta || {},
        baseInfo: gv.baseInfo || {},
        about: gv.about || {}
      }, { ink: this.color === 'ink' })
    }
  },
  methods: {
    handlePrint: function() {
      const frame = this.$refs.bookFrame
      if (!frame || !frame.contentWindow) return
      frame.contentWindow.focus()
      frame.contentWindow.print()
    }
  }
}
</script>

<style scoped>
.download-wrap {
  position: relative;
  width: 100%;
}
.download-bar {
  position: fixed;
  top: 126px;
  right: 24px;
  z-index: 100;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 8px 14px;
  background: #fff;
  border: 1px solid #c9b89a;
  border-radius: 6px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, .18);
}
.bar-label {
  font-size: 14px;
  color: #7a1f1a;
  letter-spacing: 1px;
  margin-right: 4px;
}
.field-label {
  font-size: 13px;
  color: #5a4b38;
}
.ver-select {
  font-size: 14px;
  padding: 6px 8px;
  border: 1px solid #c9b89a;
  border-radius: 4px;
  color: #3a3026;
  background: #fff;
}
.download-btn {
  padding: 8px 18px;
  background: #9b2b22;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-family: inherit;
  font-size: 15px;
  letter-spacing: 1px;
  text-decoration: none;
  cursor: pointer;
}
.download-btn:hover {
  background: #7a1f1a;
}
.book-frame {
  width: 100%;
  height: calc(100vh - 190px);
  min-height: 600px;
  border: 1px solid #c9b89a;
  background: #cdc5b4;
}
.empty-tip {
  padding: 80px 0;
  color: #8a7a60;
  font-size: 16px;
}
</style>
