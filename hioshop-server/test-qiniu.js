// 测试七牛云配置
const qiniu = require('qiniu');

// 从配置文件读取七牛云配置
const config = require('./src/common/config/config.js');

const accessKey = config.qiniu.access_key;
const secretKey = config.qiniu.secret_key;
const bucket = config.qiniu.bucket;

console.log('=== 七牛云配置测试 ===');
console.log('AccessKey:', accessKey ? '已配置' : '未配置');
console.log('SecretKey:', secretKey ? '已配置' : '未配置');
console.log('Bucket:', bucket);

// 创建鉴权对象
const mac = new qiniu.auth.digest.Mac(accessKey, secretKey);

// 创建上传策略
const options = {
    scope: bucket,
    expires: 7200
};

const putPolicy = new qiniu.rs.PutPolicy(options);

try {
    // 生成上传token
    const uploadToken = putPolicy.uploadToken(mac);
    console.log('✅ Token生成成功！');
    console.log('Token前缀:', uploadToken.substring(0, 50) + '...');
    console.log('域名:', config.qiniu.domain);
    console.log('🎉 七牛云配置验证成功！');
} catch (error) {
    console.log('❌ Token生成失败:', error.message);
    console.log('请检查AccessKey和SecretKey是否正确');
}