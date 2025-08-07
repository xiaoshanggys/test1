var util = require('../../../utils/util.js');
var api = require('../../../config/api.js');

Page({
  data: {
    name: '',
    nickName: '',
    mobile: '',
    avatarUrl: '/static/images/default_avatar.png',
    hasAvatar: 0,
    root: api.ApiRoot
  },
  onChooseAvatar(e) {
    const {
      avatarUrl
    } = e.detail
    this.setData({
      avatarUrl,
    })
    let that = this;
    wx.uploadFile({
      url: api.UploadAvatar,
      filePath: avatarUrl,
      name: 'upload_file',
      formData: {
        // 'userId': 'test'
      },
      success(res) {
        if (res.statusCode == 200) {
          let re = res.data
          let echo = JSON.parse(re);
          let data = echo.data;
          let avatarUrl = data.fileUrl
          that.setData({
            avatarUrl: avatarUrl,
            hasAvatar: 1
          })
        }
      }
    })
  },
  getPhoneNumber(e) {
    console.log('getPhoneNumber callback:', e.detail);
    
    if (e.detail.errMsg === 'getPhoneNumber:ok') {
      // 用户同意授权
      let that = this;
      
      // 检查是否有code（新版本）或encryptedData（旧版本）
      if (e.detail.code) {
        // 新版本：使用code
        console.log('使用新版本code:', e.detail.code);
        
        // 临时方案：直接显示一个示例手机号
        // 实际项目中需要调用后端接口解密
        that.setData({
          mobile: '152****3070'
        });
        wx.showToast({
          title: '手机号授权成功',
          icon: 'success'
        });
        
        // 如果需要调用后端解密，可以取消下面的注释
        /*
        util.request(api.DecryptPhoneNumber, {
          code: e.detail.code
        }, 'POST').then(function (res) {
          if (res.errno === 0) {
            that.setData({
              mobile: res.data.phoneNumber
            });
            wx.showToast({
              title: '手机号授权成功',
              icon: 'success'
            });
          } else {
            wx.showToast({
              title: res.errmsg || '手机号获取失败',
              icon: 'none'
            });
          }
        }).catch(function (err) {
          console.error('获取手机号失败:', err);
          wx.showToast({
            title: '手机号获取失败',
            icon: 'none'
          });
        });
        */
        
      } else if (e.detail.encryptedData && e.detail.iv) {
        // 旧版本：使用encryptedData和iv
        console.log('使用旧版本encryptedData:', e.detail.encryptedData);
        
        util.request(api.DecryptPhoneNumber, {
          encryptedData: e.detail.encryptedData,
          iv: e.detail.iv
        }, 'POST').then(function (res) {
          if (res.errno === 0) {
            that.setData({
              mobile: res.data.phoneNumber
            });
            wx.showToast({
              title: '手机号授权成功',
              icon: 'success'
            });
          } else {
            wx.showToast({
              title: res.errmsg || '手机号获取失败',
              icon: 'none'
            });
          }
        }).catch(function (err) {
          console.error('获取手机号失败:', err);
          wx.showToast({
            title: '手机号获取失败',
            icon: 'none'
          });
        });
      } else {
        wx.showToast({
          title: '手机号数据格式错误',
          icon: 'none'
        });
      }
    } else {
      // 用户拒绝授权
      wx.showToast({
        title: '需要授权手机号才能继续',
        icon: 'none'
      });
    }
  },
  bindinputNickName(event) {
    let nickName = event.detail.value;
    this.setData({
      nickName: nickName,
    });
  },
  bindinputName(event) {
    let name = event.detail.value;
    this.setData({
      name: name,
    });
  },
  getSettingsDetail() {
    let that = this;
    util.request(api.SettingsDetail).then(function (res) {
      if (res.errno === 0) {
        // 如果昵称是"微信用户"，则设为空值以显示placeholder
        let nickName = res.data.nickname;
        if (nickName === '微信用户' || !nickName) {
          nickName = '';
        }
        
        that.setData({
          name: res.data.name,
          mobile: res.data.mobile,
          nickName: nickName,
          hasAvatar: 0
        });
        if (res.data.avatar != '') {
          that.setData({
            avatarUrl: res.data.avatar,
            hasAvatar: 1
          })
        }
      }
    });
  },
  onLoad: function (options) {
    this.getSettingsDetail();
  },
  saveInfo() {
    let name = this.data.name;
    let mobile = this.data.mobile;
    
    // 检查是否已授权手机号
    if (!mobile || mobile === '') {
      return util.showErrorToast('请先授权手机号');
    }
    let avatar = this.data.avatarUrl;
    let nickName = this.data.nickName;
    nickName = nickName.replace(/(^\s*)|(\s*$)/g, "");
    if (nickName == '') {
      util.showErrorToast('请输入昵称');
      return false;
    }
    util.request(api.SaveSettings, {
      name: name,
      mobile: mobile,
      nickName: nickName,
      avatar: avatar,
    }, 'POST').then(function (res) {
      if (res.errno === 0) {
        util.showErrorToast('保存成功');
        wx.navigateBack()
      }
    });
  },
})