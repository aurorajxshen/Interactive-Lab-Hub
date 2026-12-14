# Add your final-project evidence here

这些文件夹已经预留在仓库里。最终报告是 `../README.md`；用 VS Code 搜索 **ADD MEDIA / ADD RESULTS / TO ADD** 找到待补位置。

| Folder | What belongs here | Example filename |
|---|---|---|
| `original-ideas/` | 学生独立完成的原始构思草图、手写笔记；标作者和日期；禁止AI代做 | `initial-sketch-jianing.jpg` |
| `process/` | 实拍开发与迭代：佩戴、接线、工具站、整合 | `iteration-02-wearable.jpg` |
| `product/` | 最终产品全景、传感器细节、网页截图 | `final-setup.jpg` |
| `user-tests/` | 经同意使用的真人测试图与反馈材料，匿名参与者编号 | `p01-pickup-feedback.jpg` |
| `video/` | 测试/演示视频说明、封面、外部链接或适合Git的短视频 | `demo-thumbnail.jpg` |
| `diagrams/` | 已生成的技术文档图：SVG源图与PNG；不是原始构思证据 | `system-architecture.png` |

在根 README 中插图示例（实际文件存在后再加入）：

```markdown
![Participant P01 returns the knife while the interface acknowledges the station](assets/user-tests/p01-return.jpg)

*Date: [actual date]. Mode: [actual mode]. Observation: [what is visible]. Assistance: [none / describe].*
```

视频示例（替换真实 URL）：

```markdown
[Watch the human-participant demonstration](REPLACE_WITH_REAL_VIDEO_URL)
```

不要把示例路径当作已存在的证据。对用户反馈保留原话和出处；总结性描述标明为paraphrase。记录代码commit、传感器模式、手动干预、是否使用热锅。大视频建议用可公开访问的链接，使用未登录窗口检查权限。

技术图来源是当前代码和已知连接映射，由 `scripts/draw_documentation.py` 生成SVG。实际转接板型号、线长、佩戴轴方向、站点尺寸和照片仍需补充。
